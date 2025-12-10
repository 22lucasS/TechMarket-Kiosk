import React, { useState, useCallback } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    ScrollView,
    Alert,
    Keyboard,
    TouchableOpacity,
    ActivityIndicator,
    StatusBar,
    Image
} from 'react-native';
import { supabase } from '../lib/supabase';
import { router, useFocusEffect } from 'expo-router';

interface Product {
    id: number;
    tittle: string;
    price: number;
    description: string;
    category: string;
    image: string;
}


const THEME = {
    BG_MAIN: '#eeeeeeff',      
    BG_CARD: '#ffffffff',      
    PRIMARY: '#b5b5b5',        
    TEXT_PRIMARY: '#555555',   
    TEXT_SECONDARY: '#A8A8B3', 
    INPUT_BG: '#dadadeff',     
    BORDER: '#323238',       
    DANGER: '#E53E3E',       
    SUCCESS: '#04D361',      
};

export default function AdminScreen() {
    const [id, setId] = useState('');
    const [tittle, setTittle] = useState('');
    const [price, setPrice] = useState('');
    const [description, setDesc] = useState('');
    const [category, setCategory] = useState('');
    const [image, setImage] = useState('');

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('id', { ascending: false });

            if (error) throw error;
            setProducts(data || []);
        } catch (err: any) {
            Alert.alert("Erro de Conexão", err.message);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchProducts();
        }, [])
    );

    const handleSelectProduct = (item: Product) => {
        setId(item.id.toString());
        setTittle(item.tittle);
        setPrice(item.price ? item.price.toString() : '');
        setDesc(item.description || '');
        setCategory(item.category || '');
        setImage(item.image || '');
    };

    const clear = () => {
        setId(''); setTittle(''); setPrice(''); setDesc(''); setCategory(''); setImage('');
        Keyboard.dismiss();
    };

    const handleLogout = () => router.replace('/');

    const handleSave = async () => {
        if (!tittle || !price || !category) {
            Alert.alert('Campos Pendentes', 'Preencha Título, Preço e Categoria.');
            return;
        }

        const priceFormatted = parseFloat(price.replace(',', '.'));
        if (isNaN(priceFormatted)) { Alert.alert('Erro', 'Preço inválido.'); return; }

        setLoading(true);
        const productData = {
            tittle,
            price: priceFormatted,
            description,
            category,
            image: image || 'https://placehold.co/400'
        };

        let error;
        if (id) {
            // UPDATE
            const { error: err } = await supabase.from('products').update(productData).eq('id', id);
            error = err;
        } else {
            // CREATE
            const { error: err } = await supabase.from('products').insert([productData]);
            error = err;
        }

        setLoading(false);

        if (error) {
            Alert.alert('Erro ao Salvar', error.message);
        } else {
            Alert.alert('Sucesso', id ? 'Produto atualizado.' : 'Produto criado.');
            clear();
            fetchProducts();
        }
    };

    const handleDelete = async () => {
        if (!id) return;
        Alert.alert(
            "Excluir Produto",
            "Esta ação não pode ser desfeita.",
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "Excluir Definitivamente",
                    style: 'destructive',
                    onPress: async () => {
                        setLoading(true);
                        const { error } = await supabase.from('products').delete().eq('id', id);
                        setLoading(false);
                        if (error) Alert.alert('Erro', error.message);
                        else {
                            clear();
                            fetchProducts();
                        }
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Top Navigation */}
            <View style={styles.navBar}>
                <View>
                    <Text style={styles.navTitle}>DASHBOARD</Text>
                    <Text style={styles.navSubtitle}>Gerenciamento</Text>
                </View>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutBadge}>
                    <Text style={styles.logoutText}>SAIR</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                
                {/* Editor Card */}
                <View style={styles.editorCard}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardLabel}>{id ? `EDITANDO // ID: ${id}` : 'NOVO REGISTRO'}</Text>
                        {id ? (
                            <TouchableOpacity onPress={clear}>
                                <Text style={styles.resetText}>CANCELAR</Text>
                            </TouchableOpacity>
                        ) : null}
                    </View>

                    <View style={styles.formGrid}>
                        <View style={styles.inputGroupFull}>
                            <Text style={styles.label}>TÍTULO DO PRODUTO</Text>
                            <TextInput 
                                style={styles.input} 
                                value={tittle} 
                                onChangeText={setTittle}
                                placeholder="Ex: Cadeira Eames"
                                placeholderTextColor={THEME.TEXT_SECONDARY}
                            />
                        </View>

                        <View style={styles.row}>
                            <View style={[styles.inputGroup, { marginRight: 10 }]}>
                                <Text style={styles.label}>CATEGORIA</Text>
                                <TextInput 
                                    style={styles.input} 
                                    value={category} 
                                    onChangeText={setCategory}
                                    placeholder="Ex: Móveis"
                                    placeholderTextColor={THEME.TEXT_SECONDARY}
                                />
                            </View>
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>PREÇO (R$)</Text>
                                <TextInput 
                                    style={styles.input} 
                                    value={price} 
                                    onChangeText={setPrice}
                                    keyboardType="numeric"
                                    placeholder="0.00"
                                    placeholderTextColor={THEME.TEXT_SECONDARY}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroupFull}>
                            <Text style={styles.label}>IMAGEM (URL)</Text>
                            <TextInput 
                                style={styles.input} 
                                value={image} 
                                onChangeText={setImage}
                                autoCapitalize="none"
                                placeholder="https://..."
                                placeholderTextColor={THEME.TEXT_SECONDARY}
                            />
                        </View>

                         <View style={styles.inputGroupFull}>
                            <Text style={styles.label}>DESCRIÇÃO</Text>
                            <TextInput 
                                style={[styles.input, styles.textArea]} 
                                value={description} 
                                onChangeText={setDesc}
                                multiline
                                placeholder="Detalhes técnicos..."
                                placeholderTextColor={THEME.TEXT_SECONDARY}
                            />
                        </View>
                    </View>

                    {/* Action Bar */}
                    <View style={styles.actionBar}>
                        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                            <Text style={styles.saveBtnText}>
                                {id ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR PRODUTO'}
                            </Text>
                        </TouchableOpacity>

                        {id ? (
                            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                                <Text style={styles.deleteBtnText}>EXCLUIR</Text>
                            </TouchableOpacity>
                        ) : null}
                    </View>
                </View>

                {/* Inventory List */}
                <Text style={styles.sectionHeader}>INVENTÁRIO ({products.length})</Text>

                {loading && !id ? (
                    <ActivityIndicator color={THEME.PRIMARY} style={{marginTop: 20}} />
                ) : (
                    <View style={styles.listContainer}>
                        {products.map((item) => (
                            <TouchableOpacity 
                                key={item.id} 
                                style={[
                                    styles.listItem, 
                                    id === item.id.toString() && styles.listItemActive
                                ]}
                                onPress={() => handleSelectProduct(item)}
                            >
                                <Image source={{uri: item.image || 'https://placehold.co/100'}} style={styles.listThumb} />
                                <View style={styles.listContent}>
                                    <Text style={styles.listTitle} numberOfLines={1}>{item.tittle}</Text>
                                    <Text style={styles.listMeta}>{item.category}  |  R$ {item.price.toFixed(2)}</Text>
                                </View>
                                <View style={styles.editBadge}>
                                    <Text style={styles.editBadgeText}>EDITAR</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                        {products.length === 0 && <Text style={styles.emptyText}>Nenhum item encontrado.</Text>}
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: THEME.BG_MAIN },
    
    navBar: {
        backgroundColor: THEME.BG_CARD,
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#ddd',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    navTitle: { color: THEME.TEXT_PRIMARY, fontSize: 18, fontWeight: '900', letterSpacing: 1 },
    navSubtitle: { color: THEME.TEXT_SECONDARY, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase' },
    logoutBadge: { padding: 8, borderWidth: 1, borderColor: '#ddd', borderRadius: 4 },
    logoutText: { color: THEME.DANGER, fontSize: 10, fontWeight: 'bold' },

    content: { padding: 20 },

    editorCard: {
        backgroundColor: THEME.BG_CARD,
        borderRadius: 8,
        padding: 20,
        borderWidth: 1,
        borderColor: '#eee',
        marginBottom: 30,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    cardLabel: { color: THEME.PRIMARY, fontSize: 12, fontWeight: 'bold', letterSpacing: 1 },
    resetText: { color: THEME.TEXT_SECONDARY, fontSize: 10, textDecorationLine: 'underline' },

    formGrid: { gap: 15 },
    row: { flexDirection: 'row', flex: 1 },
    inputGroup: { flex: 1 },
    inputGroupFull: { width: '100%' },
    label: { color: THEME.TEXT_SECONDARY, fontSize: 10, fontWeight: 'bold', marginBottom: 5, paddingLeft: 2 },
    input: {
        backgroundColor: THEME.INPUT_BG,
        borderWidth: 1,
        borderColor: 'transparent',
        color: THEME.TEXT_PRIMARY,
        padding: 12,
        borderRadius: 4,
        fontSize: 14,
    },
    textArea: { height: 80, textAlignVertical: 'top' },

    actionBar: { marginTop: 20, flexDirection: 'row', gap: 10 },
    saveBtn: { 
        flex: 1, 
        backgroundColor: THEME.PRIMARY, 
        paddingVertical: 14, 
        borderRadius: 4, 
        alignItems: 'center',
        justifyContent: 'center'
    },
    saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 12, letterSpacing: 1 },
    deleteBtn: { 
        width: 80,
        backgroundColor: 'transparent', 
        borderWidth: 1, 
        borderColor: THEME.DANGER, 
        borderRadius: 4, 
        alignItems: 'center', 
        justifyContent: 'center' 
    },
    deleteBtnText: { color: THEME.DANGER, fontWeight: 'bold', fontSize: 10 },

    sectionHeader: { color: THEME.TEXT_PRIMARY, fontSize: 14, fontWeight: 'bold', marginBottom: 15, letterSpacing: 1 },
    listContainer: { paddingBottom: 40 },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: THEME.BG_CARD,
        marginBottom: 8,
        borderRadius: 6,
        padding: 10,
        borderWidth: 1,
        borderColor: 'transparent',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    listItemActive: {
        borderColor: THEME.PRIMARY,
        borderWidth: 1,
        backgroundColor: '#fafafa'
    },
    listThumb: { width: 40, height: 40, borderRadius: 4, backgroundColor: '#eee', marginRight: 12 },
    listContent: { flex: 1 },
    listTitle: { color: THEME.TEXT_PRIMARY, fontSize: 14, fontWeight: '600' },
    listMeta: { color: THEME.TEXT_SECONDARY, fontSize: 11, marginTop: 2 },
    editBadge: { backgroundColor: '#f0f0f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    editBadgeText: { color: '#999', fontSize: 8, fontWeight: 'bold' },
    emptyText: { color: '#999', textAlign: 'center', marginTop: 20, fontStyle: 'italic' }
});