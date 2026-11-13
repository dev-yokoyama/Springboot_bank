package com.project.nexus.service;

import com.project.nexus.entity.AgenciaEntity;
import com.project.nexus.repository.AgenciaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AgenciaService {

    private final AgenciaRepository agenciaRepository;

    // Criando Agencia
    public AgenciaEntity agenciaSendoCriada(AgenciaEntity agencia){
        return agenciaRepository.save(agencia);
    }
    // Buscando agencia pelo id
    public AgenciaEntity buscandoAgencia(Long id){
        return agenciaRepository.findById(id).orElseThrow(() -> new RuntimeException("Conta nao achada com esse " + id));
    }
    // Listando todas as agencias
    public List<AgenciaEntity> listaDeAgencia(){
        return agenciaRepository.findAll();
    }
    // Atualizacao de informação
    public AgenciaEntity updateDeAgencia(AgenciaEntity agencia, Long id){
        return agenciaRepository.findById(id)
                .map(AgenciaExiste ->{
           AgenciaExiste.setEndereco(agencia.getEndereco());
           AgenciaExiste.setName(agencia.getName());
           AgenciaExiste.setTelefone(agencia.getTelefone());
           AgenciaExiste.setEmail(agencia.getEmail());
           return agenciaRepository.save(AgenciaExiste);
        }).orElseThrow(() -> new RuntimeException("Agencia nao achada para atualização"));
    }
    // excluir Agencia
    public void deletarAgencia(AgenciaEntity agencia){
        agenciaRepository.delete(agencia);
    }
}
