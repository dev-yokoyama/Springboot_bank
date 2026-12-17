package com.project.nexus.service;

import com.project.nexus.dto.*;
import com.project.nexus.entity.*;
import com.project.nexus.exception.ApiException;
import com.project.nexus.repository.*;
import com.project.nexus.util.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

// Regras de negócio das operações bancárias do cliente: abertura de conta, depósito, saque,
// Pix/TED, pagamento de boletos e extrato.
@Service
@RequiredArgsConstructor
public class BancoService {

    public static final String INSTITUICAO = "NEXUS Banco Digital";
    private static final BigDecimal LIMITE_DEPOSITO = new BigDecimal("50000.00");
    private static final BigDecimal LIMITE_PIX_NOTURNO = new BigDecimal("1000.00");

    private final ClienteRepository clienteRepository;
    private final UsuarioRepository usuarioRepository;
    private final ContaRepository contaRepository;
    private final AgenciaRepository agenciaRepository;
    private final TransacaoRepository transacaoRepository;
    private final UsuarioService usuarioService;
    private final JwtService jwtService;
    private final SecureRandom random = new SecureRandom();

    // ---------- Cadastro ----------

    @Transactional
    public LoginRespondeDTO registrar(RegistroRequestDTO req) {
        if (req == null) throw ApiException.badRequest("Dados de cadastro não enviados.");
        String nome = texto(req.nome(), "Informe seu nome completo.");
        if (nome.split("\\s+").length < 2) throw ApiException.badRequest("Informe nome e sobrenome.");
        String email = texto(req.email(), "Informe seu e-mail.").toLowerCase(Locale.ROOT);
        if (!email.matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) throw ApiException.badRequest("E-mail inválido.");
        String doc = Documentos.somenteDigitos(req.cpfCnpj());
        if (!Documentos.documentoValido(doc)) throw ApiException.badRequest("CPF ou CNPJ inválido.");
        String telefone = Documentos.somenteDigitos(req.telefone());
        if (telefone.length() < 10 || telefone.length() > 11) throw ApiException.badRequest("Telefone inválido. Use DDD + número.");
        String endereco = texto(req.endereco(), "Informe seu endereço.");
        String senha = req.senha() == null ? "" : req.senha();
        if (senha.length() < 8) throw ApiException.badRequest("A senha deve ter pelo menos 8 caracteres.");
        if (senha.length() > 72) throw ApiException.badRequest("A senha pode ter no máximo 72 caracteres.");

        if (clienteRepository.existsByCpfCnpj(doc)) throw new ApiException(HttpStatus.CONFLICT, "Já existe uma conta com este CPF/CNPJ.");
        if (clienteRepository.existsByEmailIgnoreCase(email)) throw new ApiException(HttpStatus.CONFLICT, "Este e-mail já está em uso.");
        if (usuarioRepository.findByLogin(doc).isPresent()) throw new ApiException(HttpStatus.CONFLICT, "Usuário já cadastrado.");

        ClienteEntity cliente = new ClienteEntity();
        cliente.setName(nome);
        cliente.setEmail(email);
        cliente.setCpfCnpj(doc);
        cliente.setTelefone(telefone);
        cliente.setEndereco(endereco);
        cliente = clienteRepository.save(cliente);

        UsuarioEntity usuario = new UsuarioEntity();
        usuario.setLogin(doc); // o login é o CPF/CNPJ (também é possível entrar com o e-mail)
        usuario.setSenha(senha);
        usuario.setRole(User.CLIENTE);
        usuario.setCliente(cliente);
        usuarioService.cadastrarUsuario(usuario);

        criarConta(cliente, req.tipoConta() == null ? TipoConta.CORRENTE : req.tipoConta(), null);

        return new LoginRespondeDTO(jwtService.getToken(doc), User.CLIENTE.name());
    }

    // ---------- Perfil e contas ----------

    public PerfilResponseDTO perfil(String login) {
        UsuarioEntity u = usuarioService.getLogin(login);
        List<ContaEntity> contas = u.getCliente() == null ? List.of()
                : contaRepository.findByCliente_IdOrderByIdAsc(u.getCliente().getId());
        return new PerfilResponseDTO(u.getId(), u.getLogin(), u.getRole().name(), u.getCliente(), contas);
    }

    @Transactional
    public ContaEntity abrirConta(String login, AbrirContaRequestDTO req) {
        UsuarioEntity u = usuarioService.getLogin(login);
        if (u.getCliente() == null) throw ApiException.badRequest("Somente clientes podem abrir contas.");
        TipoConta tipo = req == null || req.tipoConta() == null ? TipoConta.CORRENTE : req.tipoConta();
        boolean jaTem = contaRepository.findByCliente_IdOrderByIdAsc(u.getCliente().getId()).stream()
                .anyMatch(c -> c.getTipoConta() == tipo && c.getStatusConta() != Status.INATIVA);
        if (jaTem) throw new ApiException(HttpStatus.CONFLICT, "Você já possui uma conta " + tipo.name().toLowerCase() + ".");
        return criarConta(u.getCliente(), tipo, null);
    }

    // Cria uma conta ativa na agência padrão (ou na informada)
    @Transactional
    public ContaEntity criarConta(ClienteEntity cliente, TipoConta tipo, AgenciaEntity agencia) {
        if (agencia == null) {
            agencia = agenciaRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> ApiException.badRequest("Nenhuma agência cadastrada."));
        }
        ContaEntity conta = new ContaEntity();
        conta.setCliente(cliente);
        conta.setAgencia(agencia);
        conta.setTipoConta(tipo);
        conta.setSaldo(BigDecimal.ZERO.setScale(2));
        conta.setStatusConta(Status.ATIVA);
        conta.setDataAbertura(LocalDate.now());
        conta.setNumero(gerarNumeroConta());
        return contaRepository.save(conta);
    }

    @Transactional
    public ContaEntity alterarStatus(String login, Long contaId, Status status) {
        ContaEntity conta = contaAutorizada(login, contaId, true);
        if (status == Status.INATIVA && conta.getSaldo().signum() != 0)
            throw ApiException.badRequest("Para encerrar a conta o saldo precisa estar zerado.");
        conta.setStatusConta(status);
        return conta;
    }

    public List<TransacaoEntity> extrato(String login, Long contaId, Integer dias) {
        contaAutorizada(login, contaId, false);
        if (dias == null || dias <= 0) return transacaoRepository.findByConta_IdOrderByDataHoraDescIdDesc(contaId);
        return transacaoRepository.findByConta_IdAndDataHoraAfterOrderByDataHoraDescIdDesc(
                contaId, LocalDate.now().minusDays(dias - 1L).atStartOfDay());
    }

    // ---------- Operações ----------

    @Transactional
    public ComprovanteDTO depositar(String login, Long contaId, OperacaoRequestDTO req) {
        contaAutorizada(login, contaId, false);
        return depositarComoSistema(contaId, req);
    }

    // Depósito sem checar o dono (usado pela área administrativa)
    @Transactional
    public ComprovanteDTO depositarComoSistema(Long contaId, OperacaoRequestDTO req) {
        ContaEntity conta = travar(contaId);
        exigirAtiva(conta);
        BigDecimal valor = valorValido(req == null ? null : req.valor());
        if (valor.compareTo(LIMITE_DEPOSITO) > 0) throw ApiException.badRequest("O limite por depósito é de R$ 50.000,00.");
        conta.setSaldo(conta.getSaldo().add(valor));
        String desc = descricao(req.descricao(), "Depósito em conta");
        TransacaoEntity t = registrar(conta, TipoTransacao.DEPOSITO, true, valor, desc, conta.getCliente().getName(), novaAutenticacao());
        return comprovante(t, rotulo(conta), rotulo(conta), conta);
    }

    @Transactional
    public ComprovanteDTO sacar(String login, Long contaId, OperacaoRequestDTO req) {
        contaAutorizada(login, contaId, false);
        ContaEntity conta = travar(contaId);
        exigirAtiva(conta);
        BigDecimal valor = valorValido(req == null ? null : req.valor());
        debitar(conta, valor);
        TransacaoEntity t = registrar(conta, TipoTransacao.SAQUE, false, valor,
                descricao(req.descricao(), "Saque"), "Caixa eletrônico", novaAutenticacao());
        return comprovante(t, rotulo(conta), "Saque em espécie", conta);
    }

    @Transactional
    public ComprovanteDTO pagar(String login, Long contaId, PagamentoRequestDTO req) {
        contaAutorizada(login, contaId, false);
        if (req == null) throw ApiException.badRequest("Dados do pagamento não enviados.");
        String codigo = Documentos.somenteDigitos(req.codigoBarras());
        if (codigo.length() < 44 || codigo.length() > 48)
            throw ApiException.badRequest("Código de barras inválido. Ele deve ter entre 44 e 48 números.");
        ContaEntity conta = travar(contaId);
        exigirAtiva(conta);
        BigDecimal valor = valorValido(req.valor());
        debitar(conta, valor);
        String desc = descricao(req.descricao(), "Pagamento de boleto");
        TransacaoEntity t = registrar(conta, TipoTransacao.PAGAMENTO, false, valor, desc,
                "Boleto " + codigo.substring(0, 5) + "…" + codigo.substring(codigo.length() - 4), novaAutenticacao());
        return comprovante(t, rotulo(conta), "Boleto " + codigo, conta);
    }

    @Transactional
    public ComprovanteDTO transferir(String login, Long contaId, TransferenciaRequestDTO req) {
        contaAutorizada(login, contaId, false);
        if (req == null) throw ApiException.badRequest("Dados da transferência não enviados.");
        TipoTransacao modalidade = "TED".equalsIgnoreCase(req.modalidade()) ? TipoTransacao.TED : TipoTransacao.PIX;
        BigDecimal valor = valorValido(req.valor());
        ContaEntity destinoInfo = resolverDestino(req.destino());
        if (destinoInfo.getId().equals(contaId)) throw ApiException.badRequest("Não é possível transferir para a mesma conta.");

        int hora = LocalDateTime.now().getHour();
        if (modalidade == TipoTransacao.PIX && (hora >= 20 || hora < 6) && valor.compareTo(LIMITE_PIX_NOTURNO) > 0)
            throw ApiException.badRequest("Entre 20h e 6h o limite do Pix é de R$ 1.000,00 por transação.");

        // Trava sempre na mesma ordem (menor id primeiro) para evitar deadlock
        ContaEntity origem, destino;
        if (contaId < destinoInfo.getId()) { origem = travar(contaId); destino = travar(destinoInfo.getId()); }
        else { destino = travar(destinoInfo.getId()); origem = travar(contaId); }

        exigirAtiva(origem);
        if (destino.getStatusConta() != Status.ATIVA) throw ApiException.badRequest("A conta de destino não pode receber transferências.");
        debitar(origem, valor);
        destino.setSaldo(destino.getSaldo().add(valor));

        String auth = novaAutenticacao();
        String nomeOrigem = origem.getCliente().getName();
        String nomeDestino = destino.getCliente().getName();
        String desc = descricao(req.descricao(), null);
        TransacaoEntity saida = registrar(origem, modalidade, false, valor,
                desc != null ? desc : modalidade.name() + " enviado", nomeDestino, auth);
        registrar(destino, modalidade, true, valor,
                desc != null ? desc : modalidade.name() + " recebido", nomeOrigem, auth);

        return comprovante(saida, rotulo(origem), rotulo(destino), origem);
    }

    // Consulta de quem vai receber antes de confirmar (como nos apps de banco)
    public DestinatarioDTO consultarDestinatario(String chave) {
        ContaEntity c = resolverDestino(chave);
        return new DestinatarioDTO(c.getCliente().getName(), Documentos.mascarar(c.getCliente().getCpfCnpj()),
                agenciaFormatada(c), c.getNumero(), INSTITUICAO);
    }

    // ---------- Admin ----------

    public ResumoAdminDTO resumo(long funcionarios) {
        return new ResumoAdminDTO(clienteRepository.count(), contaRepository.count(), agenciaRepository.count(),
                funcionarios, contaRepository.somaSaldos(),
                transacaoRepository.countByDataHoraAfter(LocalDate.now().atStartOfDay()),
                transacaoRepository.findTop8ByOrderByDataHoraDescIdDesc());
    }

    // ---------- Auxiliares ----------

    private ContaEntity resolverDestino(String chaveBruta) {
        String chave = chaveBruta == null ? "" : chaveBruta.trim();
        if (chave.isEmpty()) throw ApiException.badRequest("Informe a chave Pix ou o número da conta.");

        if (chave.matches("\\d{5}-\\d")) {
            return contaRepository.findByNumero(chave).orElseThrow(() -> ApiException.notFound("Conta não encontrada."));
        }
        ClienteEntity cliente = null;
        if (chave.contains("@")) {
            cliente = clienteRepository.findFirstByEmailIgnoreCase(chave).orElse(null);
        } else {
            String dig = Documentos.somenteDigitos(chave);
            if (dig.startsWith("55") && dig.length() >= 12) dig = dig.substring(2); // +55 do telefone
            if (dig.length() == 11 || dig.length() == 14) cliente = clienteRepository.findByCpfCnpj(dig).orElse(null);
            if (cliente == null && (dig.length() == 10 || dig.length() == 11))
                cliente = clienteRepository.findFirstByTelefone(dig).orElse(null);
        }
        if (cliente == null) throw ApiException.notFound("Chave Pix não encontrada.");
        // Prioriza a conta corrente ativa
        return contaRepository.findByCliente_IdOrderByIdAsc(cliente.getId()).stream()
                .filter(c -> c.getStatusConta() == Status.ATIVA)
                .sorted((a, b) -> Boolean.compare(b.getTipoConta() == TipoConta.CORRENTE, a.getTipoConta() == TipoConta.CORRENTE))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("O destinatário não possui conta ativa."));
    }

    // Garante que o usuário logado é dono da conta (funcionários e admins podem acessar qualquer uma)
    private ContaEntity contaAutorizada(String login, Long contaId, boolean somenteDono) {
        UsuarioEntity u = usuarioService.getLogin(login);
        ContaEntity conta = contaRepository.findById(contaId).orElseThrow(() -> ApiException.notFound("Conta não encontrada."));
        boolean dono = u.getCliente() != null && conta.getCliente() != null && u.getCliente().getId().equals(conta.getCliente().getId());
        boolean staff = u.getRole() == User.ADMIN || u.getRole() == User.FUNCIONARIO;
        if (!dono && (somenteDono || !staff)) throw ApiException.forbidden("Você não tem acesso a esta conta.");
        return conta;
    }

    private ContaEntity travar(Long id) {
        return contaRepository.findByIdParaAtualizar(id).orElseThrow(() -> ApiException.notFound("Conta não encontrada."));
    }

    private void exigirAtiva(ContaEntity conta) {
        if (conta.getStatusConta() != Status.ATIVA)
            throw ApiException.badRequest("Esta conta está " + conta.getStatusConta().name().toLowerCase() + " e não permite movimentações.");
    }

    private void debitar(ContaEntity conta, BigDecimal valor) {
        if (conta.getSaldo().compareTo(valor) < 0) throw ApiException.badRequest("Saldo insuficiente.");
        conta.setSaldo(conta.getSaldo().subtract(valor));
    }

    private BigDecimal valorValido(BigDecimal valor) {
        if (valor == null || valor.signum() <= 0) throw ApiException.badRequest("O valor deve ser maior que zero.");
        if (valor.scale() > 2) throw ApiException.badRequest("Use no máximo 2 casas decimais.");
        return valor.setScale(2, RoundingMode.UNNECESSARY);
    }

    private TransacaoEntity registrar(ContaEntity conta, TipoTransacao tipo, boolean entrada, BigDecimal valor,
                                      String descricao, String contraparte, String autenticacao) {
        TransacaoEntity t = new TransacaoEntity();
        t.setConta(conta);
        t.setTipo(tipo);
        t.setEntrada(entrada);
        t.setValor(valor);
        t.setSaldoApos(conta.getSaldo());
        t.setDescricao(descricao);
        t.setContraparte(contraparte);
        t.setAutenticacao(autenticacao);
        t.setDataHora(LocalDateTime.now());
        return transacaoRepository.save(t);
    }

    private ComprovanteDTO comprovante(TransacaoEntity t, String origem, String destino, ContaEntity contaDoUsuario) {
        return new ComprovanteDTO(t.getAutenticacao(), t.getTipo().name(), t.getValor(), t.getDataHora(),
                t.getDescricao(), origem, destino, contaDoUsuario.getSaldo());
    }

    private String rotulo(ContaEntity c) {
        return c.getCliente().getName() + " · Ag " + agenciaFormatada(c) + " · CC " + c.getNumero();
    }

    public static String agenciaFormatada(ContaEntity c) {
        return c.getAgencia() == null ? "0001" : String.format("%04d", c.getAgencia().getId());
    }

    private String gerarNumeroConta() {
        String numero;
        do {
            int base = 10000 + random.nextInt(90000);
            numero = base + "-" + (base % 9 + 1) % 10;
        } while (contaRepository.existsByNumero(numero));
        return numero;
    }

    private String novaAutenticacao() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 20).toUpperCase(Locale.ROOT);
    }

    private String texto(String v, String erro) {
        if (v == null || v.isBlank()) throw ApiException.badRequest(erro);
        return v.trim();
    }

    private String descricao(String v, String padrao) {
        if (v == null || v.isBlank()) return padrao;
        String d = v.trim();
        return d.length() > 140 ? d.substring(0, 140) : d;
    }
}
