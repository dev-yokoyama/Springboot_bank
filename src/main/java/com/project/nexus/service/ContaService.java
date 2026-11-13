package com.project.nexus.service;

import com.project.nexus.entity.ClienteEntity;
import com.project.nexus.entity.ContaEntity;
import com.project.nexus.repository.ClienteRepository;
import com.project.nexus.repository.ContaRepository;
import com.project.nexus.util.Status;
import com.project.nexus.util.TipoConta;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContaService {

    private final ContaRepository contaRepository;

    private final ClienteRepository clienteRepository;


    // Criando conta
    public ContaEntity contaSendoCriada(ContaEntity contaSendoCriada,Long id) {
        if (contaSendoCriada.getTipoConta() == null) {
            contaSendoCriada.setTipoConta(TipoConta.CORRENTE);
        }
        contaSendoCriada.setStatusConta(Status.PENDENTE);

        ClienteEntity cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Cliente não encontrado com o ID: " + id));

        contaSendoCriada.setCliente(cliente);

        return contaRepository.save(contaSendoCriada);
    }



    // Buscando Conta
    public ContaEntity procurandoConta(Long id) {
        return contaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Conta não encontrada"));
    }

    // Listando contas
    public List<ContaEntity> lista() {
        return contaRepository.findAll();
    }

    // Excluir conta
    public void deleteConta(Long id) {
        contaRepository.deleteById(id);
    }

    // Ver saldo da conta
    public BigDecimal consultarSaldo(Long idConta) {
        ContaEntity conta = contaRepository.findById(idConta)
                .orElseThrow(() -> new RuntimeException("ID não encontrado"));
        return conta.getSaldo();
    }
}
