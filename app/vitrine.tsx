import React, { useCallback, useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    FlatList,
    ActivityIndicator,
    Image,
    TouchableOpacity,
    ScrollView,
    Alert,
    StatusBar,
    ImageBackground
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { supabase } from '../lib/supabase';

interface Product {
    id: number;
    tittle: string;
    price: number;
    description: string;
    image: string;
    category: string;
}


const THEME = {
    BG: '#eeeeeeff',         
    ACCENT: '#D4AF37',       
    TEXT_MAIN: '#373535ff',   
    TEXT_MUTED: '#888888',   
    CARD_BG: '#1A1A1A',      
    TAG_BG: '#333333',   
};

export default function VitrineScreen() {
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [loading, setLoading] = useState(true);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .order('tittle', { ascending: true });

            if (error) {
                Alert.alert("Erro", "Falha ao carregar.");
            } else {
                const productList = (data || []) as Product[];
                setProducts(productList);
                setFilteredProducts(productList);

                const allCategories = productList.map(p => p.category).filter(c => c != null && c !== '');
                const uniqueCategories = ['Todos', ...new Set(allCategories)];
                setCategories(uniqueCategories);
            }
        } catch (err: any) { 
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchProducts();
        }, [])
    );

    const handleFilter = (category: string) => {
        setSelectedCategory(category);
        if (category === 'Todos') {
            setFilteredProducts(products);
        } else {
            const filtered = products.filter(item => item.category === category);
            setFilteredProducts(filtered);
        }
    };

    const handleLogout = () => router.replace('/');

    if (loading) {
        return <View style={styles.center}><ActivityIndicator size="large" color={THEME.ACCENT} /></View>;
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* HEADER MINIMALISTA */}
            <View style={styles.header}>

                <TouchableOpacity onPress={handleLogout} style={styles.exitButton}>
                    <Text style={styles.exitText}>Sair</Text>
                </TouchableOpacity>
            </View>

            {/* SELETOR DE CATEGORIAS ESTILO "PILL" */}
            <View style={styles.categoryContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 20}}>
                    {categories.map((cat, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                                styles.catPill,
                                selectedCategory === cat && styles.catPillActive
                            ]}
                            onPress={() => handleFilter(cat)}
                        >
                            <Text style={[
                                styles.catText,
                                selectedCategory === cat && styles.catTextActive
                            ]}>
                                {cat}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* LISTA DE PRODUTOS */}
            <FlatList
                data={filteredProducts}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.grid}
                numColumns={2}
                ListEmptyComponent={<Text style={styles.emptyText}>Sem itens disponíveis.</Text>}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.card} activeOpacity={0.9}>
                        <ImageBackground 
                            source={{ uri: item.image || 'https://placehold.co/400' }} 
                            style={styles.cardImage}
                            imageStyle={{ borderRadius: 12 }}
                        >
                            <View style={styles.priceTag}>
                                <Text style={styles.priceText}>
                                    R$ {item.price ? item.price.toFixed(0) : '0'}
                                </Text>
                            </View>
                        </ImageBackground>
                        
                        <View style={styles.cardInfo}>
                            <Text style={styles.cardTitle} numberOfLines={1}>{item.tittle}</Text>
                            <Text style={styles.cardCategory}>{item.category?.toUpperCase()}</Text>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: THEME.BG },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: THEME.BG },

    header: {
        alignItems: 'center',
        paddingTop: 60,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#222',
    },
    brandName: {
        color: THEME.ACCENT,
        fontSize: 26,
        fontWeight: '300',
        letterSpacing: 6,
        fontFamily: 'serif', 
    },
    brandSubtitle: {
        color: '#555',
        fontSize: 10,
        letterSpacing: 3,
        marginTop: 5,
    },
    exitButton: {
        position: 'absolute',
        right: 20,
        top: 65,
    },
    exitText: {
        color: '#666',
        fontSize: 12,
    },

    categoryContainer: {
        paddingVertical: 20,
    },
    catPill: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: '#333',
        marginRight: 10,
        backgroundColor: 'transparent',
    },
    catPillActive: {
        backgroundColor: THEME.ACCENT,
        borderColor: THEME.ACCENT,
    },
    catText: {
        color: '#888',
        fontSize: 12,
        fontWeight: '500',
    },
    catTextActive: {
        color: '#000',
        fontWeight: 'bold',
    },

    grid: {
        paddingHorizontal: 10,
        paddingBottom: 40,
    },
    emptyText: {
        color: '#555',
        textAlign: 'center',
        marginTop: 50,
        fontSize: 16,
    },

    card: {
        flex: 1,
        margin: 8,
        marginBottom: 20,
    },
    cardImage: {
        width: '100%',
        height: 180, 
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
        marginBottom: 10,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#f8f8f8ff'
    },
    priceTag: {
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderTopLeftRadius: 10,
    },
    priceText: {
        color: THEME.ACCENT,
        fontWeight: 'bold',
        fontSize: 14,
    },
    cardInfo: {
        paddingHorizontal: 5,
    },
    cardTitle: {
        color: THEME.TEXT_MAIN,
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 2,
    },
    cardCategory: {
        color: '#555',
        fontSize: 10,
        letterSpacing: 1,
    }
});
