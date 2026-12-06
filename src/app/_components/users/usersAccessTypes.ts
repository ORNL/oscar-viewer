/*
 * Copyright (c) 2026. Botts Innovative Research, Inc.
 * All Rights Reserved
 */

import { Locale } from '@/app/contexts/LanguageContext';
import { getIntlLocale } from '@/app/utils/LocaleUtils';
import { EnrolledInviteCard, OscarRoleId } from '@/lib/data/oscar/AuthSessionApi';

export interface UsersBanner {
    severity: 'success' | 'error' | 'info' | 'warning';
    text: string;
}

export interface OneTimeTempPassword {
    username: string;
    password: string;
    card?: EnrolledInviteCard;
}

export interface OneTimeFedToken {
    label: string;
    token: string;
}

export interface UsersUiCopy {
    pageTitle: string;
    pageSubtitle: string;
    tabs: {
        myAccount: string;
        users: string;
        federation: string;
        policy: string;
        recovery: string;
        systemUpdate: string;
        operatorOversight: string;
    };
    roles: Record<OscarRoleId, { label: string; desc: string }>;
    accountSummaryTitle: string;
    staySignedInBadge: string;
    timedSessionBadge: (idleMin: number, maxHours: number) => string;
    allGatesScope: string;
    scopedGatesLabel: string;
    passkeysTitle: string;
    passkeysSubtitle: string;
    addPasskeyBtn: string;
    passkeyNicknameLabel: string;
    passkeyIpWarning: string;
    passkeyAlreadyExists: string;
    passkeyAddedSuccess: string;
    passkeyBlockedGuidance: string;
    noPasskeysYet: string;
    colName: string;
    colType: string;
    colCreated: string;
    colLastUsed: string;
    colActions: string;
    syncedBadge: string;
    deviceBoundBadge: string;
    renameBtn: string;
    removeBtn: string;
    changePasswordTitle: string;
    changePasswordDesc: string;
    currentPasswordLabel: string;
    newPasswordLabel: string;
    confirmPasswordLabel: string;
    showLabel: string;
    hideLabel: string;
    updatePasswordBtn: string;
    passwordUpdatedSuccess: string;
    passwordMismatchError: string;
    currentPasswordRequiredError: string;
    ssoAccountBadge: string;
    ssoManagedPasswordTitle: string;
    ssoManagedPasswordDesc: string;
    usersHeader: string;
    usersSubheader: string;
    addUserBtn: string;
    colUsername: string;
    colRole: string;
    colGateScope: string;
    colStatus: string;
    colSecurity: string;
    statusActive: string;
    statusDisabled: string;
    statusMustChangePw: string;
    editUserBtn: string;
    resetPwBtn: string;
    signOutDevicesBtn: string;
    deleteBtn: string;
    tempPasswordTitle: string;
    tempPasswordHint: string;
    copyBtn: string;
    copiedNotice: string;
    createUserDialogTitle: string;
    editUserDialogTitle: string;
    displayNameLabel: string;
    gateViewsInputLabel: string;
    gateViewsHelper: string;
    autoGenerateTempPwLabel: string;
    initialPasswordLabel: string;
    requirePwChangeOnLoginLabel: string;
    saveBtn: string;
    cancelBtn: string;
    fedHeader: string;
    fedSubheader: string;
    fedWhereToUseTitle: string;
    fedWhereToUseBody: string;
    openServersFedBtn: string;
    fedLabelInput: string;
    fedScopeInput: string;
    fedExpiryInput: string;
    fedNeverExpires: string;
    fed90Days: string;
    fed365Days: string;
    mintFedTokenBtn: string;
    newFedTokenTitle: string;
    newFedTokenHint: string;
    noFedTokens: string;
    revokeBtn: string;
    policyHeader: string;
    policySubheader: string;
    presetStaySignedInTitle: string;
    presetStaySignedInDesc: string;
    presetShiftKioskTitle: string;
    presetShiftKioskDesc: string;
    idleTimeoutLabel: string;
    maxTimeoutLabel: string;
    allowKeepSignedInLabel: string;
    oidcSectionTitle: string;
    oidcSectionDesc: string;
    enableOidcLabel: string;
    oidcProviderLabel: string;
    oidcIssuerLabel: string;
    oidcClientIdLabel: string;
    oidcClientSecretLabel: string;
    oidcAdminGroupLabel: string;
    oidcOperatorGroupLabel: string;
    oidcTrustedCaPathLabel: string;
    externalConsoleUrlLabel: string;
    externalConsoleUrlHelper: string;
    externalConsoleUrlError: string;
    openExternalSsoConsoleBtn: string;
    hubUpdatesCardTitle: string;
    hubUpdatesCardDesc: string;
    hubUpdatesOpenBtn: string;
    hubSitesOpenBtn: string;
    hubUsersOpenBtn: string;
    tunnelSsoTitle: string;
    tunnelSsoDesc: string;
    enableTunnelSsoLabel: string;
    tunnelHeaderLabel: string;
    tunnelGroupsHeaderLabel: string;
    tunnelSecretLabel: string;
    tunnelAutoViewerLabel: string;
    savePolicyBtn: string;
    policySavedSuccess: string;
    recoveryHeader: string;
    recoverySubheader: string;
    downloadChecklistBtn: string;
    confirmDeletePasskeyTitle: string;
    confirmDeletePasskeyBody: (name: string) => string;
    confirmDeleteUserTitle: string;
    confirmDeleteUserBody: (username: string) => string;
    confirmRevokeTokenTitle: string;
    confirmRevokeTokenBody: (label: string) => string;
}

export const USERS_ACCESS_COPY: Record<Locale, UsersUiCopy> = {
    en: {
        pageTitle: 'Users, Passkeys & Access Control',
        pageSubtitle: 'Manage operator accounts, offline-ready Passkeys & security keys, phone-free passwords, federation tokens, and corporate SSO.',
        tabs: {
            myAccount: 'My Account & Passkeys',
            users: 'Users & Roles',
            federation: 'Federation Tokens',
            policy: 'Sign-In & SSO Policy',
            recovery: 'Backup & Hardware Recovery',
            systemUpdate: 'System Update',
            operatorOversight: 'Operator Oversight',
        },
        roles: {
            admin: {
                label: 'Administrator',
                desc: 'Full control over OSCAR Viewer, Users & Access, Federation Tokens, and SensorHub Admin.',
            },
            operator: {
                label: 'Operator',
                desc: 'Monitor lanes, acknowledge alarms, submit adjudications, and generate reports (no admin configuration access).',
            },
            viewer: {
                label: 'Viewer (Read-Only)',
                desc: 'Read-only access to live lanes, historical events, video/waveforms, and reports (cannot adjudicate or modify settings).',
            },
        },
        accountSummaryTitle: 'Signed-In Account Summary',
        staySignedInBadge: 'Stays signed in until you click Log Out',
        timedSessionBadge: (idle, max) => `Auto-expires after ${idle}m idle / ${max}h max`,
        allGatesScope: 'All Facility Lanes',
        scopedGatesLabel: 'Assigned Operational Views',
        passkeysTitle: 'Passkeys & Hardware Security Keys (Offline-Ready)',
        passkeysSubtitle: 'Sign in with Windows Hello, Touch ID, Face ID, or a USB/NFC YubiKey. Passkey verification runs locally on this OSCAR server and works even when internet access is down.',
        addPasskeyBtn: 'Add a Passkey or Security Key',
        passkeyNicknameLabel: 'Optional label (e.g. Control Room Windows Hello or Supervisor YubiKey)',
        passkeyIpWarning: 'Passkeys require opening OSCAR via a domain name (such as https://oscar.local or your tunnel domain) rather than a raw IP address. Password sign-in works on both.',
        passkeyAlreadyExists: 'This device or security key already has a passkey registered for your account.',
        passkeyAddedSuccess: 'Passkey registered. You can now use it to sign in with one tap.',
        passkeyBlockedGuidance:
            'Your browser blocked Passkey creation immediately. Check the address bar for a warning icon (⚠️ / "Not secure"): browsers reject Passkeys whenever an HTTPS certificate warning was bypassed. On Android after installing OSCAR’s Root CA certificate below, open Settings → Apps → Chrome → Force stop, reopen OSCAR in a new tab until the warning icon disappears, and tap Add a Passkey again.',
        noPasskeysYet: 'No passkeys registered yet. You can continue signing in with your password or add a passkey above.',
        colName: 'Name',
        colType: 'Authenticator',
        colCreated: 'Added',
        colLastUsed: 'Last Used',
        colActions: 'Actions',
        syncedBadge: 'Synced',
        deviceBoundBadge: 'Hardware / Device',
        renameBtn: 'Rename',
        removeBtn: 'Remove',
        changePasswordTitle: 'Password (Works in Phone-Free Facilities & Offline)',
        changePasswordDesc: 'Choose a password of at least 14 characters. Changing your OSCAR password keeps this browser signed in, signs out any other OSCAR sessions, and does NOT require changing your Zero-Trust SSO (Authentik) password (keeping separate tunnel SSO and local OSCAR credentials provides two-layer defense-in-depth).',
        currentPasswordLabel: 'Current password',
        newPasswordLabel: 'New password (14+ characters)',
        confirmPasswordLabel: 'Confirm new password',
        showLabel: 'Show',
        hideLabel: 'Hide',
        updatePasswordBtn: 'Update Password',
        passwordUpdatedSuccess: 'Your password has been updated.',
        passwordMismatchError: 'New password and confirmation do not match.',
        currentPasswordRequiredError: 'Enter your current password to set a new password.',
        ssoAccountBadge: 'External SSO Account',
        ssoManagedPasswordTitle: 'Password Managed by External SSO',
        ssoManagedPasswordDesc: 'Your account signs in through your organization’s Identity Provider (OIDC or Zero-Trust Tunnel SSO). Local OSCAR passwords are disabled for external SSO accounts so access revocation stays centralized; manage your password in your SSO provider instead.',
        usersHeader: 'Facility User Accounts',
        usersSubheader: 'Create individual accounts for administrators, operators, and read-only auditors without needing IT command-line access.',
        addUserBtn: 'Add User',
        colUsername: 'User',
        colRole: 'Role',
        colGateScope: 'Allowed Gates / Views',
        colStatus: 'Status',
        colSecurity: 'Passkeys / Sessions',
        statusActive: 'Active',
        statusDisabled: 'Disabled',
        statusMustChangePw: 'Must Change Password',
        editUserBtn: 'Edit',
        resetPwBtn: 'Reset Password',
        signOutDevicesBtn: 'Sign Out Sessions',
        deleteBtn: 'Delete',
        tempPasswordTitle: 'One-Time Temporary Password Ready',
        tempPasswordHint: 'Share this temporary password with the user. OSCAR will prompt them to choose their own private password immediately upon first sign-in.',
        copyBtn: 'Copy',
        copiedNotice: 'Copied to clipboard.',
        createUserDialogTitle: 'Add OSCAR User Account',
        editUserDialogTitle: 'Edit User Role & Gate Scope',
        displayNameLabel: 'Full Name / Label',
        gateViewsInputLabel: 'Restrict to Operational Views (comma-separated, leave blank for all lanes)',
        gateViewsHelper: 'Example: east-gate, truck-portal (leave blank to allow all facility lanes)',
        autoGenerateTempPwLabel: 'Generate a readable temporary password automatically (Recommended)',
        initialPasswordLabel: 'Initial password (14+ characters)',
        requirePwChangeOnLoginLabel: 'Require user to choose a new password on first sign-in',
        saveBtn: 'Save',
        cancelBtn: 'Cancel',
        fedHeader: 'Federation Service Tokens',
        fedSubheader: 'Issue revocable, least-privilege tokens so remote headquarters or partner OSCAR nodes can subscribe to this site without sharing human passwords.',
        fedWhereToUseTitle: 'Where to Use a Federation Token (2-Step Multi-Site Setup)',
        fedWhereToUseBody: '1) Create an oscar_fed_... token below on the site being monitored.  2) On the monitoring / HQ OSCAR Viewer, open Servers (/servers) -> Add Server, set Authentication Method to "Federation Service Token", check Use HTTPS (port 443), and paste the token to stream into National View and Multi-Pass Vehicle Search.',
        openServersFedBtn: 'Open Servers Page (Federation Token Mode)',
        fedLabelInput: 'Remote Organization / Node Label (e.g. HQ National Operations Center)',
        fedScopeInput: 'Access Level',
        fedExpiryInput: 'Expiration',
        fedNeverExpires: 'Never (Active Until Revoked)',
        fed90Days: '90 Days',
        fed365Days: '365 Days',
        mintFedTokenBtn: 'Create Federation Token',
        newFedTokenTitle: 'Copy Federation Token Now (Shown Once)',
        newFedTokenHint: 'Paste this token into Servers (/servers) -> Add Server -> Authentication Method: Federation Service Token on the monitoring OSCAR instance.',
        noFedTokens: 'No federation service tokens issued on this node.',
        revokeBtn: 'Revoke',
        policyHeader: 'Session Lifetime, Corporate SSO & Tunnel Policy',
        policySubheader: 'Configure whether operator workstations stay signed in until explicit Log Out, and optionally link corporate OIDC or Zero-Trust Tunnel SSO (Authentik / Caddy).',
        presetStaySignedInTitle: 'Stay Signed In Until Log Out (Recommended)',
        presetStaySignedInDesc: 'Sets Idle & Maximum Timeouts to 0 and persists encrypted session hashes across browser restarts, server reboots, and upgrades.',
        presetShiftKioskTitle: 'Shared Kiosk Shift Timeout (30m Idle / 8h Max)',
        presetShiftKioskDesc: 'Automatically logs out unattended shared hallway terminals after 30 minutes of inactivity or 8 hours.',
        idleTimeoutLabel: 'Idle timeout in seconds (0 = never expire on idle)',
        maxTimeoutLabel: 'Maximum session lifetime in seconds (0 = stay signed in until Log Out)',
        allowKeepSignedInLabel: 'Allow "Keep me signed in until I log out" persistent cookie',
        oidcSectionTitle: 'Optional Organization Single Sign-On (OpenID Connect / PKCE)',
        oidcSectionDesc: 'Connect Okta, Microsoft Entra ID, Keycloak, or Authentik. Local OSCAR passwords and Passkeys always remain active so operators can sign in locally if the internet goes down.',
        enableOidcLabel: 'Enable Organization OIDC Single Sign-On button on /login',
        oidcProviderLabel: 'Button Provider Name',
        oidcIssuerLabel: 'OIDC Issuer URL (HTTPS)',
        oidcClientIdLabel: 'OIDC Client ID',
        oidcClientSecretLabel: 'OIDC Client Secret (leave blank to keep existing or for public PKCE)',
        oidcAdminGroupLabel: 'IdP Group -> Administrator',
        oidcOperatorGroupLabel: 'IdP Group -> Operator',
        oidcTrustedCaPathLabel: 'OIDC Custom CA Certificate Path (Optional PEM .crt/.pem file or folder)',
        externalConsoleUrlLabel: 'Federation Hub / External SSO Console URL (Optional HTTPS)',
        externalConsoleUrlHelper: '1-click shortcut on Users & Roles and System Update (e.g. https://hub.example.org/ for the OSCAR Federation Hub Control Center, or https://auth.hub.example.org/if/admin/). Stores zero Hub admin credentials on this OSCAR server.',
        externalConsoleUrlError: 'Enter a valid https:// URL without embedded credentials (or leave blank).',
        openExternalSsoConsoleBtn: 'Open Federation Hub Console',
        hubUpdatesCardTitle: 'Federation Hub Updates, Sites & Backups',
        hubUpdatesCardDesc: 'Manage central Headscale WireGuard tunnels, invite testers with 2-step Passkey + Video #34 onboarding emails, verify breaking-change-safe Hub security releases, and download or restore atomic Hub backups in your browser.',
        hubUpdatesOpenBtn: 'Hub Updates & Backups',
        hubSitesOpenBtn: 'Sites & Tunnels',
        hubUsersOpenBtn: 'Users & Passkey Invites',
        tunnelSsoTitle: 'Optional Zero-Trust Tunnel SSO (Authentik / Caddy)',
        tunnelSsoDesc: 'Automatically map verified Authentik / Caddy forward-auth users to local OSCAR sessions without double sign-in when authenticated with a shared secret.',
        enableTunnelSsoLabel: 'Enable Verified Tunnel Header SSO',
        tunnelHeaderLabel: 'Verified User Header',
        tunnelGroupsHeaderLabel: 'Verified Groups Header (Optional Role Mapping)',
        tunnelSecretLabel: 'Tunnel Shared Secret (16+ chars, matched against X-Oscar-Tunnel-Secret)',
        tunnelAutoViewerLabel: 'Auto-provision unknown verified tunnel users as Read-Only Viewer',
        savePolicyBtn: 'Save Security Policy',
        policySavedSuccess: 'Session and SSO security policy saved.',
        recoveryHeader: 'Non-IT Install, Backup & Hardware Replacement Guide',
        recoverySubheader: 'All user accounts, PBKDF2 password hashes, Passkeys, Federation Tokens, and encrypted Zero-Trust WireGuard tunnel state & config (remote-access/) are backed up and restored together.',
        downloadChecklistBtn: 'Download Emergency Recovery Checklist (.txt)',
        confirmDeletePasskeyTitle: 'Remove Passkey?',
        confirmDeletePasskeyBody: (name) => `Remove "${name}" from your OSCAR account? You will no longer be able to sign in with this passkey.`,
        confirmDeleteUserTitle: 'Delete User Account?',
        confirmDeleteUserBody: (u) => `Permanently delete user "${u}" and sign out all active sessions?`,
        confirmRevokeTokenTitle: 'Revoke Federation Token?',
        confirmRevokeTokenBody: (lbl) => `Immediately revoke federation token "${lbl}"? Connected remote nodes using this token will lose access immediately.`,
    },
    es: {
        pageTitle: 'Usuarios, llaves de acceso y control de acceso',
        pageSubtitle: 'Gestione cuentas de operadores, llaves Passkey/FIDO2 sin conexión, contraseñas para zonas sin teléfonos, tokens de federación y SSO corporativo.',
        tabs: {
            myAccount: 'Mi cuenta y Passkeys',
            users: 'Usuarios y roles',
            federation: 'Tokens de federación',
            policy: 'Política de sesión y SSO',
            recovery: 'Copia y reemplazo de equipo',
            systemUpdate: 'Actualización del sistema',
            operatorOversight: 'Supervisión de operadores',
        },
        roles: {
            admin: {
                label: 'Administrador',
                desc: 'Control total sobre OSCAR Viewer, Usuarios y acceso, Tokens de federación y SensorHub Admin.',
            },
            operator: {
                label: 'Operador',
                desc: 'Supervisa carriles, reconoce alarmas, envía adjudicaciones y genera informes (sin acceso a SensorHub Admin).',
            },
            viewer: {
                label: 'Lector (Solo lectura)',
                desc: 'Acceso de solo lectura a carriles en vivo, eventos, vídeo/curvas e informes (no puede adjudicar ni cambiar ajustes).',
            },
        },
        accountSummaryTitle: 'Resumen de la cuenta conectada',
        staySignedInBadge: 'Permanece conectado hasta pulsar Cerrar sesión',
        timedSessionBadge: (idle, max) => `Caduca tras ${idle}m inactivo / ${max}h máx.`,
        allGatesScope: 'Todos los carriles del sitio',
        scopedGatesLabel: 'Vistas operativas asignadas',
        passkeysTitle: 'Llaves de acceso (Passkeys) y llaves físicas (100 % sin conexión)',
        passkeysSubtitle: 'Inicie sesión con Windows Hello, Touch ID, Face ID o YubiKey USB/NFC. La verificación ocurre localmente en este servidor OSCAR incluso sin internet.',
        addPasskeyBtn: 'Añadir llave de acceso (Passkey) o llave física',
        passkeyNicknameLabel: 'Etiqueta opcional (ej. Windows Hello Sala de Control o YubiKey)',
        passkeyIpWarning: 'Las llaves Passkey requieren abrir OSCAR mediante un nombre de dominio (como https://oscar.local) en lugar de una dirección IP. Las contraseñas funcionan en ambos.',
        passkeyAlreadyExists: 'Este dispositivo o llave de seguridad ya tiene una Passkey registrada para su cuenta.',
        passkeyAddedSuccess: 'Llave de acceso registrada correctamente.',
        passkeyBlockedGuidance:
            'El navegador bloqueó la creación de la Passkey de inmediato. Revise la barra de direcciones por un icono de advertencia (⚠️ / "No es seguro"): los navegadores rechazan Passkeys si se omitió una advertencia HTTPS. En Android, tras instalar la CA Raíz de OSCAR abajo, abra Ajustes → Aplicaciones → Chrome → Forzar detención, vuelva a abrir OSCAR en una pestaña nueva hasta que desaparezca el icono ⚠️ e inténtelo de nuevo.',
        noPasskeysYet: 'Aún no hay llaves registradas. Puede iniciar sesión con contraseña o añadir una llave arriba.',
        colName: 'Nombre',
        colType: 'Autenticador',
        colCreated: 'Creada',
        colLastUsed: 'Último uso',
        colActions: 'Acciones',
        syncedBadge: 'Sincronizada',
        deviceBoundBadge: 'Dispositivo / Hardware',
        renameBtn: 'Renombrar',
        removeBtn: 'Eliminar',
        changePasswordTitle: 'Contraseña (Instalaciones sin teléfonos y sin conexión)',
        changePasswordDesc: 'Elija una contraseña de al menos 14 caracteres. Cambiar su contraseña de OSCAR mantiene activa esta sesión, cierra las demás y NO requiere cambiar la contraseña de SSO Zero-Trust (Authentik) (mantener credenciales separadas ofrece defensa en profundidad).',
        currentPasswordLabel: 'Contraseña actual',
        newPasswordLabel: 'Nueva contraseña (14+ caracteres)',
        confirmPasswordLabel: 'Confirmar nueva contraseña',
        showLabel: 'Mostrar',
        hideLabel: 'Ocultar',
        updatePasswordBtn: 'Actualizar contraseña',
        passwordUpdatedSuccess: 'Contraseña actualizada correctamente.',
        passwordMismatchError: 'La nueva contraseña y la confirmación no coinciden.',
        currentPasswordRequiredError: 'Introduzca su contraseña actual para establecer una nueva contraseña.',
        ssoAccountBadge: 'Cuenta SSO externa',
        ssoManagedPasswordTitle: 'Contraseña gestionada por SSO externo',
        ssoManagedPasswordDesc: 'Su cuenta inicia sesión a través del proveedor de identidad de su organización (OIDC o SSO de túnel Zero-Trust). Las contraseñas locales de OSCAR están deshabilitadas para cuentas SSO externas para mantener la revocación centralizada; cambie su contraseña en su proveedor SSO.',
        usersHeader: 'Cuentas de usuarios de la instalación',
        usersSubheader: 'Cree cuentas individuales para administradores, operadores y auditores sin usar línea de comandos.',
        addUserBtn: 'Añadir usuario',
        colUsername: 'Usuario',
        colRole: 'Rol',
        colGateScope: 'Vistas permitidas',
        colStatus: 'Estado',
        colSecurity: 'Passkeys / Sesiones',
        statusActive: 'Activo',
        statusDisabled: 'Deshabilitado',
        statusMustChangePw: 'Cambio de clave pendiente',
        editUserBtn: 'Editar',
        resetPwBtn: 'Restablecer clave',
        signOutDevicesBtn: 'Cerrar sesiones',
        deleteBtn: 'Eliminar',
        tempPasswordTitle: 'Contraseña temporal lista',
        tempPasswordHint: 'Entregue esta clave temporal al usuario. OSCAR le pedirá elegir su propia contraseña al iniciar sesión.',
        copyBtn: 'Copiar',
        copiedNotice: 'Copiado al portapapeles.',
        createUserDialogTitle: 'Añadir cuenta de usuario OSCAR',
        editUserDialogTitle: 'Editar rol y alcance de carril',
        displayNameLabel: 'Nombre completo / Etiqueta',
        gateViewsInputLabel: 'Restringir a Vistas Operativas (separadas por comas; vacío = todos los carriles)',
        gateViewsHelper: 'Ejemplo: east-gate, truck-portal',
        autoGenerateTempPwLabel: 'Generar contraseña temporal legible automáticamente (Recomendado)',
        initialPasswordLabel: 'Contraseña inicial (14+ caracteres)',
        requirePwChangeOnLoginLabel: 'Solicitar cambio de contraseña en el primer acceso',
        saveBtn: 'Guardar',
        cancelBtn: 'Cancelar',
        fedHeader: 'Tokens de servicio de federación',
        fedSubheader: 'Emita tokens revocables de mínimo privilegio para que nodos remotos se conecten sin compartir contraseñas humanas.',
        fedWhereToUseTitle: 'Dónde usar un token de federación (configuración multisitio en 2 pasos)',
        fedWhereToUseBody: '1) Cree un token oscar_fed_... abajo en el sitio monitoreado.  2) En el visor OSCAR de monitoreo / sede central, abra Servidores (/servers) -> Añadir servidor, elija "Token de servicio de federación", active HTTPS (puerto 443) y pegue el token para Vista Nacional y Búsqueda multipasada.',
        openServersFedBtn: 'Abrir Servidores (Modo Token de Federación)',
        fedLabelInput: 'Etiqueta de organización / nodo remoto',
        fedScopeInput: 'Nivel de acceso',
        fedExpiryInput: 'Caducidad',
        fedNeverExpires: 'Sin caducidad (Hasta revocar)',
        fed90Days: '90 días',
        fed365Days: '365 días',
        mintFedTokenBtn: 'Crear token de federación',
        newFedTokenTitle: 'Copie el token ahora (se muestra una sola vez)',
        newFedTokenHint: 'Pegue este token en Servidores (/servers) -> Añadir servidor -> Método de autenticación: Token de servicio de federación.',
        noFedTokens: 'No hay tokens de federación emitidos en este nodo.',
        revokeBtn: 'Revocar',
        policyHeader: 'Duración de sesión, SSO corporativo y túnel',
        policySubheader: 'Configure si las estaciones permanecen conectadas hasta pulsar Cerrar sesión y vincule opcionalmente OIDC o SSO por túnel Zero-Trust (Authentik / Caddy).',
        presetStaySignedInTitle: 'Mantener sesión hasta Cerrar sesión (Recomendado)',
        presetStaySignedInDesc: 'Fija los tiempos en 0 y conserva sesiones cifradas tras reinicios del navegador, del servidor y actualizaciones.',
        presetShiftKioskTitle: 'Turno de quiosco compartido (30m inactivo / 8h máx.)',
        presetShiftKioskDesc: 'Cierra automáticamente terminales desatendidos tras 30 minutos sin uso u 8 horas.',
        idleTimeoutLabel: 'Tiempo de inactividad en segundos (0 = sin caducidad)',
        maxTimeoutLabel: 'Duración máxima en segundos (0 = hasta Cerrar sesión)',
        allowKeepSignedInLabel: 'Permitir cookie persistente "Mantener la sesión iniciada"',
        oidcSectionTitle: 'Inicio de sesión único corporativo opcional (OpenID Connect / PKCE)',
        oidcSectionDesc: 'Conecte Okta, Entra ID o Keycloak. Las contraseñas y Passkeys locales permanecen siempre activas si cae internet.',
        enableOidcLabel: 'Mostrar botón OIDC SSO en /login',
        oidcProviderLabel: 'Nombre del proveedor SSO',
        oidcIssuerLabel: 'URL del emisor OIDC (HTTPS)',
        oidcClientIdLabel: 'ID de cliente OIDC',
        oidcClientSecretLabel: 'Secreto de cliente OIDC (vacío para conservar actual)',
        oidcAdminGroupLabel: 'Grupo IdP -> Administrador',
        oidcOperatorGroupLabel: 'Grupo IdP -> Operador',
        oidcTrustedCaPathLabel: 'Ruta de certificado CA personalizado OIDC (archivo o carpeta .crt/.pem opcional)',
        externalConsoleUrlLabel: 'URL del Centro de Control del Hub / consola SSO externa (HTTPS opcional)',
        externalConsoleUrlHelper: 'Acceso directo en Usuarios y roles y Actualización del sistema (ej. https://hub.example.org/ para el Centro de Control del Hub OSCAR). No almacena claves de administración del Hub.',
        externalConsoleUrlError: 'Introduzca una URL https:// válida sin credenciales incrustadas (o déjela en blanco).',
        openExternalSsoConsoleBtn: 'Abrir consola del Hub de Federación',
        hubUpdatesCardTitle: 'Actualizaciones, sitios y copias del Hub de Federación',
        hubUpdatesCardDesc: 'Administre túneles WireGuard Headscale, invite usuarios con Passkey y el vídeo #34, compruebe parches probados con protección contra cambios incompatibles y gestione copias atómicas del Hub desde el navegador.',
        hubUpdatesOpenBtn: 'Actualizaciones y copias del Hub',
        hubSitesOpenBtn: 'Sitios y túneles',
        hubUsersOpenBtn: 'Usuarios e invitaciones Passkey',
        tunnelSsoTitle: 'SSO opcional por túnel Zero-Trust (Authentik / Caddy)',
        tunnelSsoDesc: 'Asocia automáticamente usuarios verificados por forward-auth de Authentik / Caddy a sesiones OSCAR sin doble inicio de sesión.',
        enableTunnelSsoLabel: 'Habilitar SSO por cabecera verificada del túnel',
        tunnelHeaderLabel: 'Cabecera de usuario',
        tunnelGroupsHeaderLabel: 'Cabecera de grupos verificados (mapeo de rol opcional)',
        tunnelSecretLabel: 'Secreto compartido del túnel (16+ caracteres)',
        tunnelAutoViewerLabel: 'Crear perfil Lector automáticamente para usuarios del túnel',
        savePolicyBtn: 'Guardar política de seguridad',
        policySavedSuccess: 'Política de sesión y SSO guardada.',
        recoveryHeader: 'Guía sin TI: instalación, copia de seguridad y reemplazo de hardware',
        recoverySubheader: 'Todos los usuarios, contraseñas PBKDF2, Passkeys, tokens de federación y el estado y configuración cifrados del túnel WireGuard Zero-Trust (remote-access/) se respaldan y restauran juntos.',
        downloadChecklistBtn: 'Descargar lista de recuperación de emergencia (.txt)',
        confirmDeletePasskeyTitle: '¿Eliminar llave de acceso?',
        confirmDeletePasskeyBody: (name) => `¿Eliminar "${name}" de su cuenta OSCAR?`,
        confirmDeleteUserTitle: '¿Eliminar cuenta de usuario?',
        confirmDeleteUserBody: (u) => `¿Eliminar permanentemente al usuario "${u}" y cerrar sus sesiones activas?`,
        confirmRevokeTokenTitle: '¿Revocar token de federación?',
        confirmRevokeTokenBody: (lbl) => `¿Revocar inmediatamente el token "${lbl}"?`,
    },
    fr: {
        pageTitle: 'Utilisateurs, clés d’accès (Passkeys) et contrôle d’accès',
        pageSubtitle: 'Gérez les comptes opérateurs, les clés Passkey/FIDO2 hors ligne, les mots de passe sans téléphone, les jetons de fédération et le SSO.',
        tabs: {
            myAccount: 'Mon compte et Passkeys',
            users: 'Utilisateurs et rôles',
            federation: 'Jetons de fédération',
            policy: 'Politique de session et SSO',
            recovery: 'Sauvegarde et remplacement matériel',
            systemUpdate: 'Mise à jour système',
            operatorOversight: 'Suivi des opérateurs',
        },
        roles: {
            admin: {
                label: 'Administrateur',
                desc: 'Contrôle complet sur OSCAR Viewer, Utilisateurs et accès, Jetons de fédération et SensorHub Admin.',
            },
            operator: {
                label: 'Opérateur',
                desc: 'Surveille les voies, acquitte les alarmes, soumet les adjudications et génère les rapports.',
            },
            viewer: {
                label: 'Lecteur (Lecture seule)',
                desc: 'Accès en lecture seule aux voies en direct, événements, vidéos/courbes et rapports.',
            },
        },
        accountSummaryTitle: 'Résumé du compte connecté',
        staySignedInBadge: 'Reste connecté jusqu’au clic sur Déconnexion',
        timedSessionBadge: (idle, max) => `Expire après ${idle}m d’inactivité / ${max}h max`,
        allGatesScope: 'Toutes les voies du site',
        scopedGatesLabel: 'Vues opérationnelles assignées',
        passkeysTitle: 'Clés d’accès (Passkeys) et clés matérielles (100 % hors ligne)',
        passkeysSubtitle: 'Connectez-vous via Windows Hello, Touch ID, Face ID ou YubiKey USB/NFC. La vérification est locale et fonctionne même sans accès Internet.',
        addPasskeyBtn: 'Ajouter une clé Passkey ou clé matérielle',
        passkeyNicknameLabel: 'Libellé facultatif (ex. Windows Hello Salle de contrôle ou YubiKey)',
        passkeyIpWarning: 'Les clés Passkey exigent d’ouvrir OSCAR via un nom de domaine (comme https://oscar.local) plutôt qu’une adresse IP brute.',
        passkeyAlreadyExists: 'Cet appareil ou cette clé matérielle possède déjà une Passkey enregistrée pour votre compte.',
        passkeyAddedSuccess: 'Clé Passkey enregistrée avec succès.',
        passkeyBlockedGuidance:
            'Votre navigateur a immédiatement bloqué la création de la clé Passkey. Vérifiez la barre d’adresse (icône ⚠️ / « Non sécurisé ») : les navigateurs bloquent les Passkeys lorsqu’un avertissement HTTPS a été ignoré. Sur Android, après avoir installé la CA Racine OSCAR ci-dessous, ouvrez Paramètres → Applications → Chrome → Forcer l’arrêt, rouvrez OSCAR dans un nouvel onglet jusqu’à disparition du symbole ⚠️, puis réessayez.',
        noPasskeysYet: 'Aucune clé Passkey enregistrée. Vous pouvez utiliser votre mot de passe ou ajouter une clé ci-dessus.',
        colName: 'Nom',
        colType: 'Authentificateur',
        colCreated: 'Ajoutée',
        colLastUsed: 'Dernier usage',
        colActions: 'Actions',
        syncedBadge: 'Synchronisée',
        deviceBoundBadge: 'Matériel / Appareil',
        renameBtn: 'Renommer',
        removeBtn: 'Supprimer',
        changePasswordTitle: 'Mot de passe (Sites sans téléphone et hors ligne)',
        changePasswordDesc: 'Choisissez un mot de passe d’au moins 14 caractères. Modifier votre mot de passe OSCAR ne nécessite PAS de changer votre mot de passe SSO Zero-Trust (Authentik) (conserver des identifiants distincts assure une défense en profondeur).',
        currentPasswordLabel: 'Mot de passe actuel',
        newPasswordLabel: 'Nouveau mot de passe (14+ caractères)',
        confirmPasswordLabel: 'Confirmer le nouveau mot de passe',
        showLabel: 'Afficher',
        hideLabel: 'Masquer',
        updatePasswordBtn: 'Mettre à jour le mot de passe',
        passwordUpdatedSuccess: 'Votre mot de passe a été mis à jour.',
        passwordMismatchError: 'Le nouveau mot de passe et la confirmation ne correspondent pas.',
        currentPasswordRequiredError: 'Saisissez votre mot de passe actuel pour définir un nouveau mot de passe.',
        ssoAccountBadge: 'Compte SSO externe',
        ssoManagedPasswordTitle: 'Mot de passe géré par le SSO externe',
        ssoManagedPasswordDesc: 'Votre compte se connecte via le fournisseur d’identité de votre organisation (OIDC ou SSO par tunnel Zero-Trust). Les mots de passe locaux OSCAR sont désactivés pour les comptes SSO externes afin de conserver une révocation centralisée ; modifiez votre mot de passe dans votre fournisseur SSO.',
        usersHeader: 'Comptes utilisateurs du site',
        usersSubheader: 'Créez des comptes individuels pour administrateurs, opérateurs et auditeurs sans ligne de commande.',
        addUserBtn: 'Ajouter un utilisateur',
        colUsername: 'Utilisateur',
        colRole: 'Rôle',
        colGateScope: 'Vues autorisées',
        colStatus: 'État',
        colSecurity: 'Passkeys / Sessions',
        statusActive: 'Actif',
        statusDisabled: 'Désactivé',
        statusMustChangePw: 'Changement requis',
        editUserBtn: 'Modifier',
        resetPwBtn: 'Réinitialiser mot de passe',
        signOutDevicesBtn: 'Déconnecter sessions',
        deleteBtn: 'Supprimer',
        tempPasswordTitle: 'Mot de passe temporaire prêt',
        tempPasswordHint: 'Remettez ce mot de passe temporaire à l’utilisateur. OSCAR lui demandera d’en choisir un personnel dès la première connexion.',
        copyBtn: 'Copier',
        copiedNotice: 'Copié dans le presse-papiers.',
        createUserDialogTitle: 'Ajouter un compte utilisateur OSCAR',
        editUserDialogTitle: 'Modifier le rôle et les voies autorisées',
        displayNameLabel: 'Nom complet / Libellé',
        gateViewsInputLabel: 'Restreindre aux Vues Opérationnelles (séparées par virgules, vide = toutes)',
        gateViewsHelper: 'Exemple : east-gate, truck-portal',
        autoGenerateTempPwLabel: 'Générer automatiquement un mot de passe temporaire lisible (Recommandé)',
        initialPasswordLabel: 'Mot de passe initial (14+ caractères)',
        requirePwChangeOnLoginLabel: 'Imposer le changement du mot de passe à la première connexion',
        saveBtn: 'Enregistrer',
        cancelBtn: 'Annuler',
        fedHeader: 'Jetons de service de fédération',
        fedSubheader: 'Créez des jetons révocables à privilège minimal pour connecter des nœuds OSCAR distants sans partager de mot de passe humain.',
        fedWhereToUseTitle: 'Où utiliser un jeton de fédération (configuration multi-sites en 2 étapes)',
        fedWhereToUseBody: '1) Créez un jeton oscar_fed_... ci-dessous sur le site surveillé.  2) Sur la console OSCAR de supervision, ouvrez Serveurs (/servers) -> Ajouter un serveur, sélectionnez « Jeton de service de fédération », cochez HTTPS (port 443) et collez le jeton pour alimenter la Vue Nationale et la Recherche multipassage.',
        openServersFedBtn: 'Ouvrir Serveurs (Mode Jeton de Fédération)',
        fedLabelInput: 'Libellé de l’organisation / du nœud distant',
        fedScopeInput: 'Niveau d’accès',
        fedExpiryInput: 'Expiration',
        fedNeverExpires: 'Aucune (Actif jusqu’à révocation)',
        fed90Days: '90 jours',
        fed365Days: '365 jours',
        mintFedTokenBtn: 'Créer un jeton de fédération',
        newFedTokenTitle: 'Copiez ce jeton maintenant (affiché une seule fois)',
        newFedTokenHint: 'Collez ce jeton dans Serveurs (/servers) -> Ajouter un serveur -> Méthode d’authentification : Jeton de service de fédération.',
        noFedTokens: 'Aucun jeton de fédération actif sur ce nœud.',
        revokeBtn: 'Révoquer',
        policyHeader: 'Durée de session, SSO d’organisation et tunnel',
        policySubheader: 'Définissez le maintien de session jusqu’à Déconnexion et liez facultativement un fournisseur OIDC ou le SSO par tunnel Zero-Trust (Authentik / Caddy).',
        presetStaySignedInTitle: 'Rester connecté jusqu’à Déconnexion (Recommandé)',
        presetStaySignedInDesc: 'Règle les délais sur 0 et conserve les sessions chiffrées après redémarrage du navigateur, du serveur et mises à niveau.',
        presetShiftKioskTitle: 'Poste partagé (30m inactivité / 8h max)',
        presetShiftKioskDesc: 'Déconnecte automatiquement les terminaux partagés après 30 minutes d’inactivité ou 8 heures.',
        idleTimeoutLabel: 'Délai d’inactivité en secondes (0 = aucune expiration)',
        maxTimeoutLabel: 'Durée maximale en secondes (0 = jusqu’à Déconnexion)',
        allowKeepSignedInLabel: 'Autoriser le cookie persistant « Rester connecté »',
        oidcSectionTitle: 'Authentification unique d’organisation facultative (OpenID Connect / PKCE)',
        oidcSectionDesc: 'Connectez Okta, Entra ID ou Keycloak. Les mots de passe et Passkeys locaux restent toujours actifs en cas de coupure WAN.',
        enableOidcLabel: 'Afficher le bouton SSO OIDC sur /login',
        oidcProviderLabel: 'Nom du fournisseur SSO',
        oidcIssuerLabel: 'URL de l’émetteur OIDC (HTTPS)',
        oidcClientIdLabel: 'ID client OIDC',
        oidcClientSecretLabel: 'Secret client OIDC (vide pour conserver)',
        oidcAdminGroupLabel: 'Groupe IdP -> Administrateur',
        oidcOperatorGroupLabel: 'Groupe IdP -> Opérateur',
        oidcTrustedCaPathLabel: 'Chemin de certificat CA personnalisé OIDC (fichier ou dossier .crt/.pem facultatif)',
        externalConsoleUrlLabel: 'URL du Centre de contrôle du Hub / console SSO externe (HTTPS facultatif)',
        externalConsoleUrlHelper: 'Raccourci direct dans Utilisateurs et rôles et Mise à jour système (ex. https://hub.example.org/ pour le Centre de contrôle du Hub OSCAR). Aucun jeton d’administration Hub stocké.',
        externalConsoleUrlError: 'Saisissez une URL https:// valide sans identifiants intégrés (ou laissez vide).',
        openExternalSsoConsoleBtn: 'Ouvrir la console du Hub de fédération',
        hubUpdatesCardTitle: 'Mises à jour, sites et sauvegardes du Hub de fédération',
        hubUpdatesCardDesc: 'Gérez les tunnels WireGuard Headscale, invitez des utilisateurs avec Passkey et la vidéo n° 34, appliquez des mises à jour testées avec garde-fou anti-rupture et gérez les sauvegardes atomiques du Hub dans le navigateur.',
        hubUpdatesOpenBtn: 'Mises à jour et sauvegardes du Hub',
        hubSitesOpenBtn: 'Sites et tunnels',
        hubUsersOpenBtn: 'Utilisateurs et invitations Passkey',
        tunnelSsoTitle: 'SSO facultatif par tunnel Zero-Trust (Authentik / Caddy)',
        tunnelSsoDesc: 'Associe automatiquement les utilisateurs vérifiés par forward-auth Authentik / Caddy à une session OSCAR.',
        enableTunnelSsoLabel: 'Activer le SSO par en-tête de tunnel vérifié',
        tunnelHeaderLabel: 'En-tête utilisateur vérifié',
        tunnelGroupsHeaderLabel: 'En-tête de groupes vérifiés (mappage de rôle facultatif)',
        tunnelSecretLabel: 'Secret partagé du tunnel (16+ caractères)',
        tunnelAutoViewerLabel: 'Créer automatiquement un profil Lecteur pour les utilisateurs du tunnel',
        savePolicyBtn: 'Enregistrer la politique de sécurité',
        policySavedSuccess: 'Politique de session et SSO enregistrée.',
        recoveryHeader: 'Guide sans informatique : installation, sauvegarde et remplacement matériel',
        recoverySubheader: 'Tous les comptes, empreintes PBKDF2, clés Passkey, jetons de fédération ainsi que l’état et la configuration chiffrés du tunnel WireGuard Zero-Trust (remote-access/) sont sauvegardés et restaurés ensemble.',
        downloadChecklistBtn: 'Télécharger la fiche de reprise d’urgence (.txt)',
        confirmDeletePasskeyTitle: 'Supprimer la clé Passkey ?',
        confirmDeletePasskeyBody: (name) => `Supprimer « ${name} » de votre compte OSCAR ?`,
        confirmDeleteUserTitle: 'Supprimer le compte utilisateur ?',
        confirmDeleteUserBody: (u) => `Supprimer définitivement l’utilisateur « ${u} » et fermer toutes ses sessions ?`,
        confirmRevokeTokenTitle: 'Révoquer le jeton de fédération ?',
        confirmRevokeTokenBody: (lbl) => `Révoquer immédiatement le jeton « ${lbl} » ?`,
    },
    el: {
        pageTitle: 'Χρήστες, κλειδιά πρόσβασης (Passkeys) & έλεγχος πρόσβασης',
        pageSubtitle: 'Διαχειριστείτε λογαριασμούς χειριστών, κλειδιά Passkey/FIDO2 εκτός σύνδεσης, κωδικούς για χώρους χωρίς κινητά, διακριτικά ομοσπονδίας και εταιρικό SSO.',
        tabs: {
            myAccount: 'Ο λογαριασμός μου & Passkeys',
            users: 'Χρήστες & ρόλοι',
            federation: 'Διακριτικά ομοσπονδίας',
            policy: 'Πολιτική συνεδρίας & SSO',
            recovery: 'Αντίγραφα & αντικατάσταση υλικού',
            systemUpdate: 'Ενημέρωση συστήματος',
            operatorOversight: 'Εποπτεία χειριστών',
        },
        roles: {
            admin: {
                label: 'Διαχειριστής',
                desc: 'Πλήρης έλεγχος στο OSCAR Viewer, Χρήστες & πρόσβαση, Διακριτικά ομοσπονδίας και SensorHub Admin.',
            },
            operator: {
                label: 'Χειριστής',
                desc: 'Παρακολουθεί λωρίδες, αναγνωρίζει συναγερμούς, υποβάλλει αξιολογήσεις και παράγει αναφορές.',
            },
            viewer: {
                label: 'Θεατής (Μόνο ανάγνωση)',
                desc: 'Πρόσβαση μόνο για ανάγνωση σε ζωντανές λωρίδες, συμβάντα, βίντεο/καμπύλες και αναφορές.',
            },
        },
        accountSummaryTitle: 'Σύνοψη συνδεδεμένου λογαριασμού',
        staySignedInBadge: 'Παραμένει σε σύνδεση έως το κλικ στην Αποσύνδεση',
        timedSessionBadge: (idle, max) => `Λήγει μετά από ${idle}λ αδράνειας / ${max}ώ μέγ.`,
        allGatesScope: 'Όλες οι λωρίδες εγκατάστασης',
        scopedGatesLabel: 'Ανατεθειμένες Λειτουργικές Προβολές',
        passkeysTitle: 'Κλειδιά πρόσβασης (Passkeys) & κλειδιά ασφαλείας (100% εκτός σύνδεσης)',
        passkeysSubtitle: 'Συνδεθείτε με Windows Hello, Touch ID, Face ID ή YubiKey USB/NFC. Η επαλήθευση γίνεται τοπικά στον διακομιστή OSCAR ακόμη και χωρίς διαδίκτυο.',
        addPasskeyBtn: 'Προσθήκη Passkey ή κλειδιού ασφαλείας',
        passkeyNicknameLabel: 'Προαιρετική ετικέτα (π.χ. Windows Hello Κέντρου Ελέγχου ή YubiKey)',
        passkeyIpWarning: 'Τα Passkeys απαιτούν άνοιγμα του OSCAR μέσω ονόματος τομέα (π.χ. https://oscar.local) αντί διεύθυνσης IP.',
        passkeyAlreadyExists: 'Αυτή η συσκευή ή το κλειδί ασφαλείας έχει ήδη καταχωρημένο Passkey για τον λογαριασμό σας.',
        passkeyAddedSuccess: 'Το κλειδί πρόσβασης καταχωρήθηκε επιτυχώς.',
        passkeyBlockedGuidance:
            'Το πρόγραμμα περιήγησης απέκλεισε αμέσως τη δημιουργία Passkey. Ελέγξτε τη γραμμή διευθύνσεων για εικονίδιο προειδοποίησης (⚠️ / «Μη ασφαλές»): οι browsers απορρίπτουν τα Passkeys όταν έχει παρακαμφθεί προειδοποίηση HTTPS. Σε Android, μετά την εγκατάσταση του Root CA του OSCAR παρακάτω, ανοίξτε Ρυθμίσεις → Εφαρμογές → Chrome → Αναγκαστική διακοπή, ανοίξτε ξανά το OSCAR σε νέα καρτέλα μέχρι να εξαφανιστεί το ⚠️ και δοκιμάστε ξανά.',
        noPasskeysYet: 'Δεν υπάρχουν ακόμη καταχωρημένα Passkeys. Μπορείτε να συνδέεστε με κωδικό ή να προσθέσετε κλειδί παραπάνω.',
        colName: 'Όνομα',
        colType: 'Μέσο επαλήθευσης',
        colCreated: 'Προστέθηκε',
        colLastUsed: 'Τελευταία χρήση',
        colActions: 'Ενέργειες',
        syncedBadge: 'Συγχρονισμένο',
        deviceBoundBadge: 'Συσκευή / Υλικό',
        renameBtn: 'Μετονομασία',
        removeBtn: 'Αφαίρεση',
        changePasswordTitle: 'Κωδικός πρόσβασης (Χώροι χωρίς τηλέφωνα & εκτός σύνδεσης)',
        changePasswordDesc: 'Επιλέξτε κωδικό τουλάχιστον 14 χαρακτήρων. Η αλλαγή του κωδικού OSCAR ΔΕΝ απαιτεί αλλαγή του κωδικού SSO Zero-Trust (Authentik) (η διατήρηση ξεχωριστών κωδικών προσφέρει άμυνα σε βάθος).',
        currentPasswordLabel: 'Τρέχων κωδικός',
        newPasswordLabel: 'Νέος κωδικός (14+ χαρακτήρες)',
        confirmPasswordLabel: 'Επιβεβαίωση νέου κωδικού',
        showLabel: 'Εμφάνιση',
        hideLabel: 'Απόκρυψη',
        updatePasswordBtn: 'Ενημέρωση κωδικού',
        passwordUpdatedSuccess: 'Ο κωδικός σας ενημερώθηκε.',
        passwordMismatchError: 'Ο νέος κωδικός και η επιβεβαίωση δεν ταιριάζουν.',
        currentPasswordRequiredError: 'Εισαγάγετε τον τρέχοντα κωδικό σας για να ορίσετε νέο κωδικό.',
        ssoAccountBadge: 'Εξωτερικός λογαριασμός SSO',
        ssoManagedPasswordTitle: 'Κωδικός υπό διαχείριση εξωτερικού SSO',
        ssoManagedPasswordDesc: 'Ο λογαριασμός σας συνδέεται μέσω του παρόχου ταυτότητας του οργανισμού σας (OIDC ή SSO σήραγγας Zero-Trust). Οι τοπικοί κωδικοί OSCAR είναι απενεργοποιημένοι για εξωτερικούς λογαριασμούς SSO ώστε η ανάκληση πρόσβασης να παραμένει κεντρική· διαχειριστείτε τον κωδικό σας στον πάροχο SSO.',
        usersHeader: 'Λογαριασμοί χρηστών εγκατάστασης',
        usersSubheader: 'Δημιουργήστε λογαριασμούς για διαχειριστές, χειριστές και ελεγκτές χωρίς γραμμή εντολών.',
        addUserBtn: 'Προσθήκη χρήστη',
        colUsername: 'Χρήστης',
        colRole: 'Ρόλος',
        colGateScope: 'Επιτρεπόμενες προβολές',
        colStatus: 'Κατάσταση',
        colSecurity: 'Passkeys / Συνεδρίες',
        statusActive: 'Ενεργός',
        statusDisabled: 'Ανενεργός',
        statusMustChangePw: 'Απαιτείται αλλαγή κωδικού',
        editUserBtn: 'Επεξεργασία',
        resetPwBtn: 'Επαναφορά κωδικού',
        signOutDevicesBtn: 'Αποσύνδεση συνεδριών',
        deleteBtn: 'Διαγραφή',
        tempPasswordTitle: 'Προσωρινός κωδικός έτοιμος',
        tempPasswordHint: 'Δώστε αυτόν τον προσωρινό κωδικό στον χρήστη. Το OSCAR θα ζητήσει νέο προσωπικό κωδικό κατά την πρώτη σύνδεση.',
        copyBtn: 'Αντιγραφή',
        copiedNotice: 'Αντιγράφηκε στο πρόχειρο.',
        createUserDialogTitle: 'Προσθήκη λογαριασμού χρήστη OSCAR',
        editUserDialogTitle: 'Επεξεργασία ρόλου & επιτρεπόμενων πυλών',
        displayNameLabel: 'Πλήρες όνομα / Ετικέτα',
        gateViewsInputLabel: 'Περιορισμός σε Λειτουργικές Προβολές (με κόμμα, κενό = όλες οι λωρίδες)',
        gateViewsHelper: 'Παράδειγμα: east-gate, truck-portal',
        autoGenerateTempPwLabel: 'Αυτόματη δημιουργία ευανάγνωστου προσωρινού κωδικού (Συνιστάται)',
        initialPasswordLabel: 'Αρχικός κωδικός (14+ χαρακτήρες)',
        requirePwChangeOnLoginLabel: 'Απαίτηση αλλαγής κωδικού στην πρώτη σύνδεση',
        saveBtn: 'Αποθήκευση',
        cancelBtn: 'Ακύρωση',
        fedHeader: 'Διακριτικά υπηρεσίας ομοσπονδίας',
        fedSubheader: 'Εκδώστε ανακλητά διακριτικά ελάχιστων προνομίων ώστε απομακρυσμένοι κόμβοι OSCAR να συνδέονται χωρίς κοινή χρήση κωδικών.',
        fedWhereToUseTitle: 'Πού χρησιμοποιείται ένα διακριτικό ομοσπονδίας (ρύθμιση 2 βημάτων)',
        fedWhereToUseBody: '1) Δημιουργήστε ένα διακριτικό oscar_fed_... παρακάτω στον παρακολουθούμενο κόμβο.  2) Στο OSCAR Viewer εποπτείας, ανοίξτε Διακομιστές (/servers) -> Προσθήκη διακομιστή, επιλέξτε «Διακριτικό υπηρεσίας ομοσπονδίας», ενεργοποιήστε HTTPS (θύρα 443) και επικολλήστε το διακριτικό για Εθνική Προβολή & Αναζήτηση πολλαπλών διελεύσεων.',
        openServersFedBtn: 'Άνοιγμα Διακομιστών (Λειτουργία Διακριτικού Ομοσπονδίας)',
        fedLabelInput: 'Ετικέτα απομακρυσμένου οργανισμού / κόμβου',
        fedScopeInput: 'Επίπεδο πρόσβασης',
        fedExpiryInput: 'Λήξη',
        fedNeverExpires: 'Ποτέ (Ενεργό έως ανάκληση)',
        fed90Days: '90 ημέρες',
        fed365Days: '365 ημέρες',
        mintFedTokenBtn: 'Δημιουργία διακριτικού ομοσπονδίας',
        newFedTokenTitle: 'Αντιγράψτε το διακριτικό τώρα (εμφανίζεται μία φορά)',
        newFedTokenHint: 'Επικολλήστε το στους Διακομιστές (/servers) -> Προσθήκη διακομιστή -> Μέθοδος ταυτοποίησης: Διακριτικό υπηρεσίας ομοσπονδίας.',
        noFedTokens: 'Δεν έχουν εκδοθεί διακριτικά ομοσπονδίας σε αυτόν τον κόμβο.',
        revokeBtn: 'Ανάκληση',
        policyHeader: 'Διάρκεια συνεδρίας, εταιρικό SSO & σήραγγα',
        policySubheader: 'Ρυθμίστε την παραμονή σε σύνδεση έως την Αποσύνδεση και συνδέστε προαιρετικά OIDC ή SSO σήραγγας Zero-Trust (Authentik / Caddy).',
        presetStaySignedInTitle: 'Παραμονή σε σύνδεση έως την Αποσύνδεση (Συνιστάται)',
        presetStaySignedInDesc: 'Ορίζει τα όρια σε 0 και διατηρεί τις συνεδρίες μετά από επανεκκινήσεις περιηγητή, διακομιστή και αναβαθμίσεις.',
        presetShiftKioskTitle: 'Κοινόχρηστος σταθμός βάρδιας (30λ αδράνεια / 8ώ μέγ.)',
        presetShiftKioskDesc: 'Αποσυνδέει αυτόματα κοινόχρηστα τερματικά μετά από 30 λεπτά αδράνειας ή 8 ώρες.',
        idleTimeoutLabel: 'Όριο αδράνειας σε δευτερόλεπτα (0 = χωρίς λήξη)',
        maxTimeoutLabel: 'Μέγιστη διάρκεια σε δευτερόλεπτα (0 = έως την Αποσύνδεση)',
        allowKeepSignedInLabel: 'Επιτρέπεται μόνιμο cookie «Διατήρηση σύνδεσης»',
        oidcSectionTitle: 'Προαιρετική εταιρική ενιαία σύνδεση (OpenID Connect / PKCE)',
        oidcSectionDesc: 'Συνδέστε Okta, Entra ID ή Keycloak. Οι τοπικοί κωδικοί και τα Passkeys παραμένουν πάντα ενεργοί αν πέσει το διαδίκτυο.',
        enableOidcLabel: 'Εμφάνιση κουμπιού OIDC SSO στη σελίδα /login',
        oidcProviderLabel: 'Όνομα παρόχου SSO',
        oidcIssuerLabel: 'URL εκδότη OIDC (HTTPS)',
        oidcClientIdLabel: 'ID πελάτη OIDC',
        oidcClientSecretLabel: 'Μυστικό πελάτη OIDC (κενό για διατήρηση)',
        oidcAdminGroupLabel: 'Ομάδα IdP -> Διαχειριστής',
        oidcOperatorGroupLabel: 'Ομάδα IdP -> Χειριστής',
        oidcTrustedCaPathLabel: 'Διαδρομή προσαρμοσμένου πιστοποιητικού CA OIDC (προαιρετικό αρχείο/φάκελος .crt/.pem)',
        externalConsoleUrlLabel: 'URL Κέντρου Ελέγχου Hub / εξωτερικής κονσόλας SSO (προαιρετικό HTTPS)',
        externalConsoleUrlHelper: 'Συντόμευση στους Χρήστες & ρόλους και στην Ενημέρωση συστήματος (π.χ. https://hub.example.org/ για το Κέντρο Ελέγχου Hub OSCAR). Χωρίς αποθήκευση κλειδιών διαχείρισης Hub.',
        externalConsoleUrlError: 'Εισαγάγετε έγκυρο URL https:// χωρίς ενσωματωμένα διαπιστευτήρια (ή αφήστε κενό).',
        openExternalSsoConsoleBtn: 'Άνοιγμα κονσόλας Hub Ομοσπονδίας',
        hubUpdatesCardTitle: 'Ενημερώσεις, ιστότοποι & αντίγραφα Hub Ομοσπονδίας',
        hubUpdatesCardDesc: 'Διαχειριστείτε σήραγγες WireGuard Headscale, προσκαλέστε χρήστες με Passkey & βίντεο #34, εφαρμόστε δοκιμασμένες ενημερώσεις με προστασία ασυμβατότητας και διαχειριστείτε ατομικά αντίγραφα του Hub από τον περιηγητή.',
        hubUpdatesOpenBtn: 'Ενημερώσεις & αντίγραφα Hub',
        hubSitesOpenBtn: 'Ιστότοποι & σήραγγες',
        hubUsersOpenBtn: 'Χρήστες & προσκλήσεις Passkey',
        tunnelSsoTitle: 'Προαιρετικό SSO σήραγγας Zero-Trust (Authentik / Caddy)',
        tunnelSsoDesc: 'Αντιστοιχίζει αυτόματα επαληθευμένους χρήστες forward-auth (Authentik / Caddy) σε συνεδρίες OSCAR.',
        enableTunnelSsoLabel: 'Ενεργοποίηση SSO επαληθευμένης κεφαλίδας σήραγγας',
        tunnelHeaderLabel: 'Κεφαλίδα χρήστη',
        tunnelGroupsHeaderLabel: 'Κεφαλίδα επαληθευμένων ομάδων (προαιρετική αντιστοίχιση ρόλων)',
        tunnelSecretLabel: 'Κοινόχρηστο μυστικό σήραγγας (16+ χαρακτήρες)',
        tunnelAutoViewerLabel: 'Αυτόματη δημιουργία προφίλ Θεατή για χρήστες σήραγγας',
        savePolicyBtn: 'Αποθήκευση πολιτικής ασφαλείας',
        policySavedSuccess: 'Η πολιτική συνεδρίας και SSO αποθηκεύτηκε.',
        recoveryHeader: 'Οδηγός χωρίς ΙΤ: εγκατάσταση, αντίγραφα & αντικατάσταση υλικού',
        recoverySubheader: 'Όλοι οι χρήστες, οι κωδικοί PBKDF2, τα Passkeys, τα διακριτικά ομοσπονδίας και η κρυπτογραφημένη κατάσταση/ρύθμιση σήραγγας WireGuard Zero-Trust (remote-access/) αποθηκεύονται και επαναφέρονται μαζί.',
        downloadChecklistBtn: 'Λήψη λίστας ανάκτησης έκτακτης ανάγκης (.txt)',
        confirmDeletePasskeyTitle: 'Αφαίρεση κλειδιού Passkey;',
        confirmDeletePasskeyBody: (name) => `Να αφαιρεθεί το «${name}» από τον λογαριασμό σας;`,
        confirmDeleteUserTitle: 'Διαγραφή λογαριασμού χρήστη;',
        confirmDeleteUserBody: (u) => `Να διαγραφεί οριστικά ο χρήστης «${u}» και να κλείσουν οι συνεδρίες του;`,
        confirmRevokeTokenTitle: 'Ανάκληση διακριτικού ομοσπονδίας;',
        confirmRevokeTokenBody: (lbl) => `Να ανακληθεί αμέσως το διακριτικό «${lbl}»;`,
    },
};

export function formatDateTime(epochMs: number, locale: Locale): string {
    if (!epochMs || epochMs <= 0) return '—';
    try {
        return new Intl.DateTimeFormat(getIntlLocale(locale), {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(epochMs));
    } catch {
        return new Date(epochMs).toISOString();
    }
}

export function buildHubSectionUrl(
    baseUrl: string,
    sectionHash: '#sites' | '#users' | '#updates',
): string {
    try {
        const parsed = new URL(baseUrl);
        if ((parsed.pathname === '/' || parsed.pathname === '') && !parsed.hash) {
            return `${parsed.origin}/${sectionHash}`;
        }
    } catch {
        // Fall back to configured URL
    }
    return baseUrl;
}

export function buildRecoveryChecklistText(hostname: string): string {
    const lines = [
        '========================================================================',
        `OSCAR 4.3.0 — NON-IT INSTALL, BACKUP & HARDWARE REPLACEMENT CHECKLIST`,
        `Generated: ${new Date().toISOString()} | Node: ${hostname}`,
        '========================================================================',
        '',
        '1. KEEP THIS SEPARATE FROM THE SERVER:',
        '   - Copy secrets/backup-key.txt to an offline USB drive or supervisor safe.',
        '   - Keep at least two Administrator accounts (or one Passkey + one Password',
        '     saved in your facility safe) so a lost phone/YubiKey never locks you out.',
        '',
        '2. ROUTINE SINGLE-COMMAND BACKUP (INCLUDES ALL USERS, PASSKEYS & TUNNEL):',
        '   - Linux:   sudo bash oscar.sh backup && sudo bash oscar.sh backup-verify',
        '   - Windows: .\\oscar.bat backup   then   .\\oscar.bat backup-verify',
        '   What is inside the encrypted snapshot automatically:',
        '     * PostGIS database + immutable Parquet archive parity receipts',
        '     * All user accounts, roles, gate scopes, Passkeys & Federation Tokens',
        '     * TLS certificates (.env, secrets/, tls/)',
        '     * Encrypted Zero-Trust WireGuard remote-access tunnel state & config (remote-access/)',
        '',
        '3. FULL HARDWARE REPLACEMENT (IF SERVER FAILS):',
        '   Step A: Extract oscar-4.3.0.zip on the replacement Ubuntu 24.04/26.04 LTS or Windows 11 PC.',
        '   Step B: Attach your backup drive and place secrets/backup-key.txt in place.',
        '   Step C: Run:',
        '           Linux:   sudo bash oscar.sh restore --backup <BACKUP_ID> --confirm <BACKUP_ID>',
        '           Windows: .\\oscar.bat restore -BackupId <BACKUP_ID> -Confirm <BACKUP_ID>',
        '   Result: Every user account, Passkey, active session, lane configuration, historical',
        '           alarm, and Zero-Trust WireGuard tunnel reconnects automatically.',
        '',
    ];
    return lines.join('\n');
}
