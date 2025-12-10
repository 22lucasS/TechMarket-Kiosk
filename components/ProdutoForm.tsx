import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,  
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { supabase } from '../lib/supabase';

interface Produto {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
}

interface ProdutoFormProps {
  initialProduct?: Produto; 
  onOperationComplete: () => void; 
}

export default function ProdutoForm({ initialProduct, onOperationComplete }: ProdutoFormProps) {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialProduct) {
      setNome(initialProduct.nome);
      setDescricao(initialProduct.descricao);
      setPreco(initialProduct.preco.toFixed(2).toString());
    } else {
      setNome('');
      setDescricao('');
      setPreco('');
    }
  }, [initialProduct]);

  const handleSave = async () => {
    if (!nome || !descricao || !preco) {
      Alert.alert('Atenção', 'Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);
    const precoFloat = parseFloat(preco.replace(',', '.'));
    
    const productData = {
      nome: nome,
      descricao: descricao,
      preco: precoFloat,
    };

    let error = null;
    let successMessage = '';

    if (initialProduct) {

      const { error: updateError } = await supabase
        .from('products')
        .update(productData)
        .eq('id', initialProduct.id);
      error = updateError;
      successMessage = 'Produto atualizado com sucesso!';
    } else {
     
      const { error: insertError } = await supabase
        .from('products')
        .insert([productData]);
      error = insertError;
      successMessage = 'Produto cadastrado com sucesso!';
    }

    setLoading(false);

    if (error) {
      console.error('Erro na Operação:', error.message);
      Alert.alert('Erro', `Não foi possível salvar o produto: ${error.message}`);
    } else {
      Alert.alert('Sucesso', successMessage);
      if (!initialProduct) {
        setNome('');
        setDescricao('');
        setPreco('');
      }
      onOperationComplete();
    }
  };

  const handleDelete = async () => {
    if (!initialProduct) return;

    Alert.alert(
      'Confirmação',
      `Tem certeza que deseja DELETAR o produto "${initialProduct.nome}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'DELETAR',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            
            const { error } = await supabase
              .from('products')
              .delete()
              .eq('id', initialProduct.id); 

            setLoading(false);

            if (error) {
              console.error('Erro ao Deletar:', error.message);
              Alert.alert('Erro', `Não foi possível deletar o produto: ${error.message}`);
            } else {
              Alert.alert('Sucesso', 'Produto deletado com sucesso!');
              onOperationComplete(); 
            }
          },
        },
      ]
    );
  };

  const isEditing = !!initialProduct;
  const buttonTitle = isEditing ? 'Atualizar Produto' : 'Cadastrar Produto';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>{isEditing ? 'Editar Produto' : 'Novo Produto'}</Text>
        
        <Text style={styles.label}>Nome:</Text>
        <TextInput
          style={styles.input}
          value={nome}
          onChangeText={setNome}
          placeholder="Nome do produto"
          editable={!loading}
        />

        <Text style={styles.label}>Descrição:</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={descricao}
          onChangeText={setDescricao}
          placeholder="Descrição detalhada do produto"
          multiline
          numberOfLines={4}
          editable={!loading}
        />

        <Text style={styles.label}>Preço (R$):</Text>
        <TextInput
          style={styles.input}
          value={preco}
          onChangeText={setPreco}
          placeholder="Ex: 99.90"
          keyboardType="numeric"
          editable={!loading}
        />

        <View style={styles.buttonSpacing}>
          <Button
            title={loading ? 'Processando...' : buttonTitle}
            onPress={handleSave}
            disabled={loading}
            color="#28a745"
          />
        </View>

        {isEditing && (
          <Button
            title={loading ? 'Deletando...' : 'Deletar Produto'}
            onPress={handleDelete}
            disabled={loading}
            color="#dc3545"
          />
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 15,
    marginBottom: 5,
    color: '#555',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 5,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  buttonSpacing: {
    marginTop: 30,
    marginBottom: 10,
  },
});