package com.project.nexus.config;

import com.project.nexus.entity.*;
import com.project.nexus.repository.*;
import com.project.nexus.service.BancoService;
import com.project.nexus.service.UsuarioService;
import com.project.nexus.util.TipoConta;
import com.project.nexus.util.TipoTransacao;
import com.project.nexus.util.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

// Cria os dados mínimos para o sistema funcionar ao subir pela primeira vez:
// uma agência, o usuário administrador e (opcionalmente) dois clientes de demonstração.
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final AgenciaRepository agenciaRepository;
    private final UsuarioRepository usuarioRepository;
    private final ClienteRepository clienteRepository;
    private final ContaRepository contaRepository;
    private final TransacaoRepository transacaoRepository;
    private final UsuarioService usuarioService;
    private final BancoService bancoService;

    @Value("${nexus.admin.login:admin}")
    private String adminLogin;
    @Value("${nexus.admin.senha:admin123}")
    private String adminSenha;
    @Value("${nexus.seed.demo:true}")
    private boolean demo;

    @Override
    @Transactional
    public void run(String... args) {
        if (agenciaRepository.count() == 0) {
            AgenciaEntity ag = new AgenciaEntity();
            ag.setName("Agência Central");
            ag.setEndereco("Av. Paulista, 1000 - Bela Vista, São Paulo/SP");
            ag.setTelefone("1130000000");
            ag.setEmail("central@nexus.dev");
            ag.setAtiva(true);
            agenciaRepository.save(ag);
            log.info("Agência padrão criada.");
        }
        if (usuarioRepository.findByLogin(adminLogin).isEmpty()) {
            UsuarioEntity admin = new UsuarioEntity();
            admin.setLogin(adminLogin);
            admin.setSenha(adminSenha);
            admin.setRole(User.ADMIN);
            usuarioService.cadastrarUsuario(admin);
            log.info("Usuário administrador '{}' criado.", adminLogin);
        }
        if (demo && clienteRepository.count() == 0) {
            ContaEntity maria = cliente("Maria Souza", "maria@nexus.dev", "52998224725", "11987654321", "maria123");
            ContaEntity joao = cliente("João Lima", "joao@nexus.dev", "11144477735", "21998765432", "joao123");
            historico(maria, joao);
            log.info("Clientes de demonstração criados (maria@nexus.dev / maria123, joao@nexus.dev / joao123).");
        }
    }

    private ContaEntity cliente(String nome, String email, String cpf, String tel, String senha) {
        ClienteEntity c = new ClienteEntity();
        c.setName(nome);
        c.setEmail(email);
        c.setCpfCnpj(cpf);
        c.setTelefone(tel);
        c.setEndereco("Rua das Flores, 123 - São Paulo/SP");
        c = clienteRepository.save(c);
        UsuarioEntity u = new UsuarioEntity();
        u.setLogin(cpf);
        u.setSenha(senha);
        u.setRole(User.CLIENTE);
        u.setCliente(c);
        usuarioService.cadastrarUsuario(u);
        return bancoService.criarConta(c, TipoConta.CORRENTE, null);
    }

    // Gera ~30 dias de movimentações para o gráfico e o extrato não começarem vazios
    private void historico(ContaEntity maria, ContaEntity joao) {
        Object[][] mov = {
                {29, maria, TipoTransacao.DEPOSITO, true, "4800.00", "Salário", "Empresa XPTO Ltda"},
                {27, maria, TipoTransacao.PAGAMENTO, false, "1250.00", "Aluguel", "Imobiliária Lar"},
                {24, maria, TipoTransacao.PAGAMENTO, false, "189.90", "Conta de luz", "Enel SP"},
                {20, maria, TipoTransacao.PIX, false, "320.00", "Mercado do mês", "Mercado Central"},
                {15, maria, TipoTransacao.PIX, true, "780.00", "Freela de design", "Ana Pereira"},
                {11, maria, TipoTransacao.PAGAMENTO, false, "99.90", "Internet fibra", "Vivo"},
                {6, maria, TipoTransacao.PIX, false, "150.00", "Presente", "João Lima"},
                {6, joao, TipoTransacao.PIX, true, "150.00", "Presente", "Maria Souza"},
                {3, maria, TipoTransacao.PIX, true, "1200.00", "Reembolso viagem", "Carlos Alves"},
                {1, maria, TipoTransacao.SAQUE, false, "200.00", "Saque", "Caixa eletrônico"},
                {28, joao, TipoTransacao.DEPOSITO, true, "3100.00", "Salário", "Comércio Rio Ltda"},
                {13, joao, TipoTransacao.PAGAMENTO, false, "420.00", "Cartão de crédito", "Boleto"},
        };
        for (Object[] m : mov) {
            ContaEntity conta = (ContaEntity) m[1];
            boolean entrada = (boolean) m[3];
            BigDecimal valor = new BigDecimal((String) m[4]);
            conta.setSaldo(entrada ? conta.getSaldo().add(valor) : conta.getSaldo().subtract(valor));
            TransacaoEntity t = new TransacaoEntity();
            t.setConta(conta);
            t.setTipo((TipoTransacao) m[2]);
            t.setEntrada(entrada);
            t.setValor(valor);
            t.setSaldoApos(conta.getSaldo());
            t.setDescricao((String) m[5]);
            t.setContraparte((String) m[6]);
            t.setAutenticacao(UUID.randomUUID().toString().replace("-", "").substring(0, 20).toUpperCase());
            t.setDataHora(LocalDate.now().minusDays((int) m[0]).atTime(9 + (int) m[0] % 10, 15 + (int) m[0]));
            transacaoRepository.save(t);
        }
        contaRepository.save(maria);
        contaRepository.save(joao);
    }
}
