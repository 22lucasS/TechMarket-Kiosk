import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import { router } from 'expo-router';

const COLORS = {
    BACKGROUND_DARK: '#F4F4F4', 
    BACKGROUND_LIGHT: '#FFFFFF',
    ACCENT: '#2C3E50', 
    PRIMARY: '#3498DB', 
    SECONDARY: '#E74C3C', 
    BORDER: '#BDC3C7', 
    TEXT_DARK: '#333333',
    TEXT_LIGHT: '#FFFFFF',
};


export default function LoginScreen() {
    const [user, setUser] = useState('');
    const [password, setPassword] = useState('');

    const handleClientAccess = () => {
        router.replace('/vitrine');
    };

    const handleAdminAccess = () => {
        if (!user || !password) {
            Alert.alert("ERRO DE ACESSO", "Preencha o Usuário e Senha de Gerente.");
            return;
        }

       
        if (user.toLowerCase() === 'admin' && password === '1234') {
            setUser('');
            setPassword('');
            router.replace('/admin');
        } else {
            Alert.alert("ACESSO NEGADO", "Credenciais de Gerente Inválidas.");
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollArea} keyboardShouldPersistTaps="handled">

                <View style={styles.logoArea}>
                    <Text style={styles.mainTitle}>[ SISTEMA DE ACESSO ]</Text>
                    <Text style={styles.subTitle}>ENTRADA</Text>
                </View>

                {/* Panel Cliente - Ação Principal */}
                <View style={styles.clientPanel}>
                    <Text style={styles.panelHeaderClient}>STATUS: VISITANTE</Text>
                    <Text style={styles.panelInstruction}>
                        Acessar como cliente para navegar no catálogo.
                    </Text>

                    <TouchableOpacity style={styles.accessButtonClient} onPress={handleClientAccess}>
                        <Text style={styles.accessButtonTextClient}>VER VITRINE</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.separator}>
                    <View style={styles.line} />
                    <Text style={styles.separatorText}>GERÊNCIA</Text>
                    <View style={styles.line} />
                </View>

                {/* Panel Admin - Acesso Restrito */}
                <View style={styles.adminPanel}>
                    <Text style={styles.panelHeaderAdmin}>AUTENTICAÇÃO NECESSÁRIA</Text>

                    <Text style={styles.inputLabel}>Usuário</Text>
                    <TextInput
                        style={styles.inputField}
                        placeholder="admin"
                        placeholderTextColor={COLORS.BORDER}
                        value={user}
                        onChangeText={setUser}
                        autoCapitalize="none"
                    />

                    <Text style={styles.inputLabel}>Senha</Text>
                    <TextInput
                        style={styles.inputField}
                        placeholder="1234"
                        placeholderTextColor={COLORS.BORDER}
                        secureTextEntry={true}
                        value={password}
                        onChangeText={setPassword}
                       
                    />

                    <TouchableOpacity style={styles.accessButtonAdmin} onPress={handleAdminAccess}>
                        <Text style={styles.accessButtonTextAdmin}>ACESSAR PAINEL</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
   
    container: { flex: 1, backgroundColor: COLORS.BACKGROUND_DARK },
    scrollArea: { flexGrow: 1, justifyContent: 'center', padding: 25 },
    
    logoArea: { alignItems: 'center', marginBottom: 50 },
    mainTitle: { 
        fontSize: 28, 
        fontWeight: 'bold', 
        color: COLORS.ACCENT, 
        letterSpacing: 2, 
        textTransform: 'uppercase'
    },
    subTitle: { 
        fontSize: 18, 
        color: COLORS.PRIMARY, 
        letterSpacing: 3, 
        textTransform: 'uppercase', 
        marginTop: 5 
    },

    // Painel Cliente
    clientPanel: {
        backgroundColor: COLORS.BACKGROUND_LIGHT,
        padding: 25,
        borderRadius: 4,
        alignItems: 'center',
        marginBottom: 30,
        borderWidth: 2,
        borderColor: COLORS.PRIMARY, 
    },
    panelHeaderClient: { fontSize: 18, fontWeight: '700', color: COLORS.PRIMARY, marginBottom: 10 },
    panelInstruction: { textAlign: 'center', color: COLORS.TEXT_DARK, marginBottom: 25, fontSize: 14 },
    accessButtonClient: {
        backgroundColor: COLORS.PRIMARY, 
        paddingVertical: 18,
        width: '100%',
        borderRadius: 4,
        alignItems: 'center',
    },
    accessButtonTextClient: { color: COLORS.TEXT_LIGHT, fontWeight: 'bold', fontSize: 18, letterSpacing: 1 },

    // Separador
    separator: { flexDirection: 'row', alignItems: 'center', marginVertical: 30 },
    line: { flex: 1, height: 1, backgroundColor: COLORS.BORDER },
    separatorText: { marginHorizontal: 15, color: COLORS.ACCENT, fontWeight: '600', fontSize: 12, textTransform: 'uppercase' },

    // Painel Admin
    adminPanel: {
        backgroundColor: COLORS.BACKGROUND_LIGHT,
        padding: 25,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: COLORS.ACCENT, 
    },
    panelHeaderAdmin: { fontSize: 18, fontWeight: '600', color: COLORS.ACCENT, marginBottom: 20, textAlign: 'center' },
    inputLabel: { color: COLORS.TEXT_DARK, marginBottom: 5, fontWeight: '600', fontSize: 14 },
    inputField: {
        backgroundColor: COLORS.BACKGROUND_DARK,
        borderWidth: 1,
        borderColor: COLORS.BORDER,
        borderRadius: 4, 
        padding: 15,
        marginBottom: 20,
        fontSize: 16,
        color: COLORS.TEXT_DARK,
    },
    accessButtonAdmin: {
        backgroundColor: COLORS.ACCENT, 
        paddingVertical: 15,
        borderRadius: 4,
        alignItems: 'center',
        marginTop: 10,
    },
    accessButtonTextAdmin: { color: COLORS.TEXT_LIGHT, fontWeight: 'bold', fontSize: 16, letterSpacing: 1 }
});