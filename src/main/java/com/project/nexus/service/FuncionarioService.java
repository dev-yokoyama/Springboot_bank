package com.project.nexus.service;

import com.project.nexus.entity.FuncionarioEntity;
import com.project.nexus.repository.FuncionarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FuncionarioService {
    private final FuncionarioRepository funcionarioRepository;

    // Criação de funcionario
    public FuncionarioEntity cadastroDeFuncionario(FuncionarioEntity funcionario){
        return funcionarioRepository.save(funcionario);
    }

    //buscar de funcionario pelo id
    public FuncionarioEntity busca(Long id){
        return funcionarioRepository.findById(id).orElseThrow(() -> new RuntimeException("Funcionario nao achado"));
    }
    // Lista de funcionario
    public List<FuncionarioEntity> lista(){
        return funcionarioRepository.findAll();
    }

    //Delete de funcionario
    public void deletando(Long id){
        funcionarioRepository.deleteById(id);
    }

    //Atualizacao de funcionario
    public FuncionarioEntity updateDeFuncionario(Long id, FuncionarioEntity funcionario){
        return funcionarioRepository.findById(id).map(funcionarioExiste -> {
            funcionarioExiste.setTelefone(funcionario.getTelefone());
            funcionarioExiste.setEmail(funcionario.getEmail());
            funcionarioExiste.setSetor(funcionario.getSetor());
            funcionarioExiste.setCargo(funcionario.getCargo());
            funcionarioExiste.setAgencia(funcionario.getAgencia());

            return funcionarioRepository.save(funcionarioExiste);
        }).orElseThrow(() -> new RuntimeException("funcionario nao encontrado"));
    }
}
