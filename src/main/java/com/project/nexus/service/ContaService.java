package com.project.nexus.service;

import com.project.nexus.dto.ContaResquestDTO;
import com.project.nexus.dto.OperacaoRequestDTO;
import com.project.nexus.entity.AgenciaEntity;
import com.project.nexus.entity.ClienteEntity;
import com.project.nexus.entity.ContaEntity;
import com.project.nexus.exception.ApiException;
import com.project.nexus.repository.AgenciaRepository;
import com.project.nexus.repository.ClienteRepository;
import com.project.nexus.repository.ContaRepository;
import com.project.nexus.repository.TransacaoRepository;
import com.project.nexus.util.Documentos;
import com.project.nexus.util.TipoConta;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContaService {

    private final ContaRepository contaRepository;
    private final AgenciaRepository agenciaRepository;
    private final ClienteRepository clienteRepository;
    private final TransacaoRepository transacaoRepository;
    private final BancoService bancoService;

    // Criando conta para um cliente existente (feito pelo funcionário/admin)
    @Transactional
    public ContaEntity contaSendoCriada(ContaResquestDTO dto) {
        if (dto == null) throw ApiException.badRequest("Dados da conta não enviados.");
        ClienteEntity cliente = clienteRepository.findByCpfCnpj(Documentos.somenteDigitos(dto.cliente_cpfCnpj()))
                .orElseThrow(() -> ApiException.notFound("Cliente não encontrado com CPF/CNPJ: " + dto.cliente_cpfCnpj()));
        AgenciaEntity agencia = dto.agencia_id() == null ? null : agenciaRepository.findById(dto.agencia_id())
                .orElseThrow(() -> ApiException.notFound("Agência não encontrada."));
        ContaEntity conta = bancoService.criarConta(cliente, dto.tipo_conta() == null ? TipoConta.CORRENTE : dto.tipo_conta(), agencia);
        if (dto.saldo() != null && dto.saldo().signum() > 0) {
            // usa o fluxo normal de depósito para que fique registrado no extrato
            bancoService.depositarComoSistema(conta.getId(), new OperacaoRequestDTO(dto.saldo(), "Depósito inicial"));
            conta = contaRepository.findById(conta.getId()).orElseThrow();
        }
        return conta;
    }

    // Buscando Conta
    public ContaEntity procurandoConta(Long id) {
        return contaRepository.findById(id).orElseThrow(() -> ApiException.notFound("Conta não encontrada"));
    }

    // Listando contas
    public List<ContaEntity> lista() {
        return contaRepository.findAll();
    }

    // Excluir conta (só se estiver zerada)
    @Transactional
    public void deleteConta(Long id) {
        ContaEntity conta = procurandoConta(id);
        if (conta.getSaldo() != null && conta.getSaldo().signum() != 0)
            throw ApiException.badRequest("A conta precisa estar com saldo zerado para ser excluída.");
        transacaoRepository.deleteAll(transacaoRepository.findByConta_IdOrderByDataHoraDescIdDesc(id));
        contaRepository.delete(conta);
    }

    // Ver saldo da conta
    public BigDecimal consultarSaldo(Long idConta) {
        return procurandoConta(idConta).getSaldo();
    }
}
