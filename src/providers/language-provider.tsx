"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Language = "es" | "en";

type Messages = Record<string, string>;

const translations: Record<Language, Messages> = {
  es: {
    // Header & Nav
    brand: "GTM",
    home: "Inicio",
    features: "Características",
    pricing: "Precios",
    contact: "Contacto",
    support: "Soporte",
    dashboard: "Panel",
    tasks: "Tareas",
    calendar: "Calendario",
    labels: "Etiquetas",
    profile: "Perfil",
    adminHealth: "Salud",
    login: "Ingresar",
    register: "Registro",
    themeLight: "Claro",
    themeDark: "Oscuro",
    language: "Idioma",
    
    // Footer
    footerTitle: "Gestor de Tareas Moderno",
    footerDesc: "Aplicación web para organizar tareas, subtareas, etiquetas y recordatorios.",
    footerSubline: "Organiza tus tareas, recordatorios, etiquetas y archivos en un solo lugar para trabajar con claridad.",
    footerNote: "Hecho con foco en seguridad, accesibilidad y rendimiento para equipos modernos.",
    
    // Hero Section
    heroTitle: "Organiza tus estudios, entregas y exámenes en un solo lugar.",
    heroDescription: "GTM es un gestor de tareas gratuito pensado para universitarios y estudiantes. Crea tareas, agrega recordatorios, organiza por materias y nunca más olvides una fecha de entrega.",
    heroCtaPrimary: "Crear cuenta gratis",
    heroCtaSecondary: "Ya tengo cuenta",
    statQuickRegister: "Registro rápido",
    statPrice: "Precio",
    statPriceValue: "Gratis",
    statFor: "Para",
    statForValue: "Estudiantes",
    
    // Hero Card
    heroCardTitle: "Mi semana",
    heroCardDay: "Miércoles, 10:30",
    heroCardToday: "Hoy",
    heroTask1: "Entregar ensayo de Historia",
    heroTask1Tag: "Urgente",
    heroTask2: "Estudiar para parcial de Cálculo",
    heroTask2Tag: "Examen",
    heroTask3: "Revisar proyecto de Programación",
    heroTask3Tag: "Proyecto",
    heroWeekLabel: "Esta semana",
    heroWeekTitle: "Semana de parciales",
    heroPending: "4 pendientes",
    
    // Features Section
    featuresLabel: "Todo lo que necesitas",
    featuresTitle: "Herramientas simples para organizar tu vida académica.",
    featuresDescription: "GTM te ayuda a tener claridad sobre tus pendientes, planificar tu semestre y reducir el estrés de olvidar entregas. Todo en una interfaz limpia que funciona de día y de noche.",
    
    // Feature Cards
    feature1Title: "Tareas y subtareas claras",
    feature1Desc: "Divide tus proyectos en pasos manejables. Ve qué sigue sin perder tiempo adivinando.",
    feature2Title: "Recordatorios que ayudan",
    feature2Desc: "Recibe alertas antes de tus entregas y exámenes. Nunca más olvides una fecha importante.",
    feature3Title: "Calendario visual",
    feature3Desc: "Vista semanal y mensual para planificar tu semestre. Ve todo de un vistazo.",
    feature4Title: "Etiquetas por materia",
    feature4Desc: "Organiza por curso, prioridad o tipo de tarea. Encuentra todo en segundos.",
    feature5Title: "Adjunta tus archivos",
    feature5Desc: "Guarda PDFs, apuntes y recursos junto a cada tarea. Todo en un solo lugar.",
    feature6Title: "Tus datos seguros",
    feature6Desc: "Sesiones protegidas y tu información a salvo mientras estudias.",
    
    // Why GTM Section
    whyLabel: "¿Por qué GTM?",
    whyTitle: "Estudia mejor, no más duro.",
    whyDescription: "Cuando sabes exactamente qué tienes que hacer y cuándo, puedes enfocarte en lo importante: aprender y aprobar. GTM te da esa claridad.",
    
    // Reason Cards
    reason1Title: "Menos estrés, más control",
    reason1Subtitle: "Sabe exactamente qué hacer día con día.",
    reason1Point1: "Vista diaria con tus prioridades claras.",
    reason1Point2: "Calendario con fechas de entrega visibles.",
    reason1Point3: "Indicadores de lo que vence pronto.",
    reason2Title: "Organiza tu semestre",
    reason2Subtitle: "Planifica trabajos, exámenes y proyectos.",
    reason2Point1: "Etiquetas por materia o curso.",
    reason2Point2: "Recordatorios antes de cada entrega.",
    reason2Point3: "Notas y archivos en cada tarea.",
    reason3Title: "Simple y confiable",
    reason3Subtitle: "Sin complicaciones, solo lo que necesitas.",
    reason3Point1: "Interfaz limpia y fácil de usar.",
    reason3Point2: "Funciona en light y dark mode.",
    reason3Point3: "Soporte disponible si tienes dudas.",
    
    // Pricing Section
    pricingLabel: "Planes",
    pricingTitle: "Gratis para siempre. Mejoras opcionales.",
    pricingDescription: "GTM es y será gratuito para todos los estudiantes. Si quieres apoyar el proyecto y obtener funciones extras, puedes hacerlo con un pago único.",
    
    // Student Plan
    planStudentName: "Estudiante",
    planStudentBadge: "Gratis para siempre",
    planStudentPrice: "$0",
    planStudentDesc: "Todo lo que necesitas para organizar tu vida académica sin pagar nada.",
    planStudentFeature1: "Tareas y subtareas ilimitadas",
    planStudentFeature2: "Etiquetas por materia y prioridad",
    planStudentFeature3: "Calendario semanal y mensual",
    planStudentFeature4: "Recordatorios básicos",
    planStudentFeature5: "Adjuntos básicos",
    planStudentCta: "Empezar gratis",
    
    // Contributor Plan
    planContributorName: "Contribuidor",
    planContributorBadge: "Pago único",
    planContributorPrice: "$4",
    planContributorPriceSuffix: "una sola vez",
    planContributorDesc: "Apoya el desarrollo de GTM y desbloquea funciones adicionales para siempre.",
    planContributorFeature1: "Todo lo del plan Estudiante",
    planContributorFeature2: "Recordatorios ilimitados por tarea",
    planContributorFeature3: "Adjuntos ampliados",
    planContributorFeature4Coming: "Próximamente:",
    planContributorFeature4: "Integración con IA",
    planContributorCta: "Contribuir",
    planContributorNote: "Tu apoyo ayuda a mantener GTM gratuito para todos.",
    
    // Contact Section
    contactLabel: "¿Tienes dudas?",
    contactTitle: "Escríbenos cuando quieras",
    contactDescription: "Si tienes preguntas sobre cómo usar GTM o quieres sugerir mejoras, estamos aquí para ayudarte. Respuesta rápida y sin complicaciones.",
    contactCtaEmail: "Enviar correo",
    contactCtaGithub: "Ver repositorio",
    contactInfoTitle: "Contacto",
    contactInfoEmail: "Correo: jaredjosue888@gmail.com",
    contactInfoGithub: "GitHub: github.com/JaredChR",
    contactInfoResponse: "Respondo en menos de 24 horas.",
    
    // Final CTA Section
    ctaTitle: "Empieza a organizar tus estudios hoy",
    ctaDescription: "Crea tu cuenta en menos de 2 minutos, agrega tus materias como etiquetas y deja que GTM te ayude a no olvidar ninguna entrega.",
    ctaButton: "Empezar ahora",

    // Auth - Login
    authAppName: "Gestor de Tareas Moderno",
    authSecurityNote: "Tu información está protegida. Nunca compartiremos tus datos.",
    authLoginTitle: "Iniciar sesión",
    authLoginDescription: "Accede con tus credenciales para gestionar tus tareas.",
    authCreateAccount: "Crear cuenta",
    authEmailLabel: "Correo electrónico",
    authPasswordLabel: "Contraseña",
    authLoginButton: "Entrar",
    authLoginLoading: "Validando...",
    authLoginError: "No se pudo iniciar sesión. Intenta de nuevo.",
    authOrLoginWith: "O ingresa con tu correo",
    authEmailPlaceholder: "tu@correo.com",
    authPasswordPlaceholder: "Ingresa tu contraseña",
    authForgotPassword: "¿Olvidaste tu contraseña?",

    // Auth - Forgot Password
    authForgotPasswordTitle: "Recuperar contraseña",
    authForgotPasswordDescription: "Ingresa tu correo electrónico y te enviaremos instrucciones para restablecer tu contraseña.",
    authForgotPasswordButton: "Enviar instrucciones",
    authForgotPasswordLoading: "Enviando...",
    authForgotPasswordSuccess: "Si existe una cuenta con ese correo, recibirás instrucciones para restablecer tu contraseña.",
    authBackToLogin: "Volver al inicio de sesión",
    authResetTitle: "Establecer nueva contraseña",
    authResetDescription: "Ingresa una contraseña nueva para tu cuenta.",
    authResetNewPassword: "Nueva contraseña",
    authResetButton: "Guardar contraseña",
    authResetLoading: "Guardando...",
    authResetSuccess: "Contraseña actualizada. Ya puedes iniciar sesión.",
    authResetError: "No se pudo restablecer la contraseña.",
    authResetInvalidToken: "El enlace de recuperación no es válido o está incompleto.",
    profileDeleteAccountTitle: "Eliminar cuenta",
    profileDeleteAccountDescription: "Se eliminarán tus tareas, etiquetas, adjuntos y sesiones de forma permanente.",
    profileCurrentPassword: "Contraseña actual",
    profileDeleteAccountConfirm: "Confirmo que deseo eliminar mi cuenta permanentemente",
    profileDeleteAccountValidation: "Debes confirmar la eliminación e ingresar tu contraseña actual.",
    profileDeleteAccountButton: "Eliminar cuenta",
    profileDeleteAccountLoading: "Eliminando…",
    profileDeleteAccountError: "No se pudo eliminar la cuenta.",
    profileEyebrow: "Perfil",
    profileHeading: "Preferencias de usuario",
    profileSubheading: "Administra tu información personal, seguridad y sesiones activas.",
    profileSummaryTitle: "Datos del usuario",
    profileSummaryDescription: "Información de tu cuenta.",
    profileEmail: "Correo",
    profileTimezone: "Zona horaria",
    profileTimezoneUnset: "Sin configurar",
    profileRoles: "Roles",
    profileEditTitle: "Editar perfil",
    profileEditDescription: "Actualiza tu nombre visible y tu zona horaria.",
    profileDisplayNameLabel: "Nombre visible",
    profileDisplayNamePlaceholder: "Tu nombre",
    profileTimezoneHelp: "Usa una zona IANA válida, por ejemplo America/Costa_Rica.",
    profileSaveButton: "Guardar cambios",
    profileSaving: "Guardando...",
    profileSaveSuccess: "Perfil actualizado correctamente.",
    profileSaveError: "No se pudo actualizar el perfil.",
    profileValidationName: "Ingresa un nombre de hasta 120 caracteres.",
    profileValidationTimezone: "Selecciona una zona horaria válida.",
    profilePasswordTitle: "Cambiar contraseña",
    profilePasswordDescription: "Al cambiarla se cerrarán todas las sesiones activas.",
    profileNewPassword: "Nueva contraseña",
    profileConfirmPassword: "Confirmar contraseña",
    profilePasswordButton: "Cambiar contraseña",
    profilePasswordSaving: "Cambiando...",
    profilePasswordSuccess: "Contraseña actualizada. Inicia sesión nuevamente.",
    profilePasswordError: "No se pudo cambiar la contraseña.",
    profilePasswordMismatch: "Las contraseñas no coinciden.",
    profilePasswordMin: "La contraseña debe tener al menos 8 caracteres.",
    profilePasswordSame: "La nueva contraseña debe ser diferente de la actual.",
    profileSessionsTitle: "Sesiones activas",
    profileSessionsDescription: "Revisa y revoca los dispositivos con sesión iniciada.",
    profileSessionsLoading: "Cargando sesiones...",
    profileSessionsError: "No se pudieron cargar las sesiones.",
    profileSessionsEmpty: "No hay sesiones activas.",
    profileSessionsCurrent: "Sesión actual",
    profileSessionsCreated: "Creada",
    profileSessionsExpires: "Expira",
    profileSessionsRevoke: "Revocar",
    profileSessionsRevoking: "Revocando...",
    profileSessionsRevokeAll: "Cerrar todas las sesiones",
    profileSessionsRevokeAllLoading: "Cerrando sesiones...",
    profileSessionsRevokeAllSuccess: "Se cerraron las sesiones activas.",
    profileSessionsRevokeSuccess: "Sesión revocada.",
    profileSessionsRevokeError: "No se pudo revocar la sesión.",
    profileLoading: "Cargando perfil...",
    profileLoadError: "No se pudo cargar el perfil.",
    profileRetry: "Reintentar",

    // Auth - Register
    authRegisterTitle: "Crear cuenta",
    authRegisterDescription: "Regístrate para comenzar a organizar tus tareas.",
    authAlreadyHaveAccount: "¿Ya tienes cuenta?",
    authUsernameLabel: "Nombre de usuario",
    authUsernamePlaceholder: "Elige un nombre de usuario",
    authConfirmPasswordLabel: "Confirmar contraseña",
    authConfirmPasswordPlaceholder: "Repite tu contraseña",
    authRegisterButton: "Registrarse",
    authRegisterLoading: "Creando cuenta...",
    authRegisterError: "No se pudo crear la cuenta. Intenta de nuevo.",
    authPasswordHint: "La contraseña debe tener mínimo 8 caracteres. Evita reutilizar claves de otros servicios.",
    authOrRegisterWith: "O crea tu cuenta con correo",

    // Auth - Validation
    authValidationEmailInvalid: "Ingresa un correo electrónico válido",
    authValidationPasswordMin: "La contraseña debe tener al menos 8 caracteres",
    authValidationUsernameMin: "El nombre de usuario debe tener al menos 2 caracteres",
    authValidationUsernameMax: "El nombre de usuario no puede exceder 80 caracteres",
    authValidationPasswordsMismatch: "Las contraseñas no coinciden",

    // Auth - OAuth
    authContinueWithGoogle: "Continuar con Google",
    authOpeningGoogle: "Abriendo Google...",
    authContinueWithGitHub: "Continuar con GitHub",
    authOpeningGitHub: "Abriendo GitHub...",
    authOauthError: "No se pudo iniciar el flujo OAuth. Intenta de nuevo.",

    // Auth - Backend errors
    authErrorEmailExists: "Ya existe un usuario con el email proporcionado.",
    authErrorInvalidCredentials: "Credenciales inválidas.",
    authErrorUserInactive: "El usuario no está activo.",
    authErrorInvalidToken: "Token inválido.",
    authErrorRefreshTokenInvalid: "El refresh token es inválido.",
    authErrorRefreshTokenExpired: "El refresh token ha sido revocado o expirado.",
    authErrorUserDeactivated: "El usuario está desactivado.",
    authErrorNoAuthCodeOrToken: "No se recibió authorization code ni access token.",

    // Auth - Callback
    authConnectingWith: "Conectando con",
    authAuthError: "Error de autenticación",
    authValidatingSession: "Estamos validando la sesión con el proveedor seleccionado.",
    authBackToHome: "Volver al inicio",
    authValidatingCredentials: "Validando credenciales...",
    authProviderNotSupported: "Proveedor de autenticación no soportado.",
    authProviderCancelled: "El proveedor canceló la autenticación.",
    authNoAuthCode: "No se recibió el código de autorización. Intenta de nuevo.",
    authStateMismatch: "El estado de la solicitud no coincide. Inicia el proceso otra vez.",
    authSuccess: "Autenticación exitosa. Redirigiendo a tu panel...",
    authCouldNotComplete: "No se pudo completar el login. Inténtalo nuevamente.",
    authGoToLogin: "Ir al login",
    authRetry: "Reintentar",

    // Auth - TOS Acceptance
    authAcceptTos: "Acepto los",
    authTermsOfService: "Términos de Servicio",
    authMustAcceptTos: "Debes aceptar los Términos de Servicio para continuar.",

    // Terms of Service Page
    tosTitle: "Términos de Servicio",
    tosLastUpdated: "Última actualización",
    tosBackToHome: "Volver al inicio",
    tosIntroTitle: "1. Introducción",
    tosIntroText: "Bienvenido a GTM (Gestor de Tareas Moderno). Estos Términos de Servicio regulan el uso de nuestra plataforma. Al crear una cuenta o utilizar nuestros servicios, aceptas cumplir con estos términos.",
    tosAcceptanceTitle: "2. Aceptación de los Términos",
    tosAcceptanceText: "Al acceder o utilizar GTM, confirmas que has leído, comprendido y aceptado estos Términos de Servicio. Si no estás de acuerdo con alguna parte de estos términos, no debes utilizar el servicio.",
    tosServiceUseTitle: "3. Uso del Servicio",
    tosServiceUseText: "GTM es una herramienta de productividad diseñada para ayudarte a organizar tareas, recordatorios y proyectos. Al usar el servicio, te comprometes a:",
    tosServiceUseItem1: "Proporcionar información veraz y actualizada durante el registro.",
    tosServiceUseItem2: "Mantener la confidencialidad de tus credenciales de acceso.",
    tosServiceUseItem3: "No utilizar el servicio para fines ilegales o no autorizados.",
    tosServiceUseItem4: "No intentar acceder a cuentas de otros usuarios sin autorización.",
    tosAccountTitle: "4. Cuenta de Usuario",
    tosAccountText: "Eres responsable de todas las actividades que ocurran bajo tu cuenta. Debes notificarnos inmediatamente si detectas cualquier uso no autorizado. Nos reservamos el derecho de suspender o eliminar cuentas que violen estos términos.",
    tosPrivacyTitle: "5. Privacidad y Datos",
    tosPrivacyText: "Respetamos tu privacidad. Los datos que almacenas en GTM son tuyos. No vendemos ni compartimos tu información personal con terceros. Utilizamos medidas de seguridad estándar de la industria para proteger tus datos.",
    tosIntellectualTitle: "6. Propiedad Intelectual",
    tosIntellectualText: "GTM es un proyecto de código abierto; su código y funcionalidad están disponibles públicamente. La base de datos de usuarios (datos personales y credenciales) no es parte del código abierto y se mantiene privada. El contenido que creas y almacenas en la plataforma sigue siendo de tu propiedad.",
    tosLiabilityTitle: "7. Limitación de Responsabilidad",
    tosLiabilityText: "GTM se proporciona \"tal cual\" sin garantías de ningún tipo. No seremos responsables por pérdidas de datos, interrupciones del servicio o daños indirectos derivados del uso de la plataforma.",
    tosModificationsTitle: "8. Modificaciones",
    tosModificationsText: "Nos reservamos el derecho de modificar estos términos en cualquier momento. Las modificaciones entrarán en vigor inmediatamente después de su publicación. El uso continuado del servicio constituye la aceptación de los términos modificados.",
    tosContactTitle: "9. Contacto",
    tosContactText: "Si tienes preguntas sobre estos Términos de Servicio, puedes contactarnos en:",
  },
  en: {
    // Header & Nav
    brand: "GTM",
    home: "Home",
    features: "Features",
    pricing: "Pricing",
    contact: "Contact",
    support: "Support",
    dashboard: "Dashboard",
    tasks: "Tasks",
    calendar: "Calendar",
    labels: "Labels",
    profile: "Profile",
    adminHealth: "Health",
    login: "Login",
    register: "Sign Up",
    themeLight: "Light",
    themeDark: "Dark",
    language: "Language",
    
    // Footer
    footerTitle: "Modern Task Manager",
    footerDesc: "Web app to manage tasks, subtasks, labels and reminders.",
    footerSubline: "Organize your tasks, reminders, labels and files in one place to work clearly.",
    footerNote: "Built with focus on security, accessibility and performance for modern teams.",
    
    // Hero Section
    heroTitle: "Organize your studies, assignments and exams in one place.",
    heroDescription: "GTM is a free task manager designed for college and university students. Create tasks, add reminders, organize by subjects and never miss a deadline again.",
    heroCtaPrimary: "Create free account",
    heroCtaSecondary: "I have an account",
    statQuickRegister: "Quick signup",
    statPrice: "Price",
    statPriceValue: "Free",
    statFor: "For",
    statForValue: "Students",
    
    // Hero Card
    heroCardTitle: "My week",
    heroCardDay: "Wednesday, 10:30",
    heroCardToday: "Today",
    heroTask1: "Submit History essay",
    heroTask1Tag: "Urgent",
    heroTask2: "Study for Calculus exam",
    heroTask2Tag: "Exam",
    heroTask3: "Review Programming project",
    heroTask3Tag: "Project",
    heroWeekLabel: "This week",
    heroWeekTitle: "Midterms week",
    heroPending: "4 pending",
    
    // Features Section
    featuresLabel: "Everything you need",
    featuresTitle: "Simple tools to organize your academic life.",
    featuresDescription: "GTM helps you have clarity on your pending tasks, plan your semester and reduce the stress of forgetting deadlines. All in a clean interface that works day and night.",
    
    // Feature Cards
    feature1Title: "Clear tasks and subtasks",
    feature1Desc: "Break down your projects into manageable steps. See what's next without guessing.",
    feature2Title: "Helpful reminders",
    feature2Desc: "Get alerts before your deadlines and exams. Never forget an important date again.",
    feature3Title: "Visual calendar",
    feature3Desc: "Weekly and monthly view to plan your semester. See everything at a glance.",
    feature4Title: "Labels by subject",
    feature4Desc: "Organize by course, priority or task type. Find everything in seconds.",
    feature5Title: "Attach your files",
    feature5Desc: "Save PDFs, notes and resources with each task. Everything in one place.",
    feature6Title: "Your data is safe",
    feature6Desc: "Protected sessions and your information safe while you study.",
    
    // Why GTM Section
    whyLabel: "Why GTM?",
    whyTitle: "Study smarter, not harder.",
    whyDescription: "When you know exactly what you have to do and when, you can focus on what matters: learning and passing. GTM gives you that clarity.",
    
    // Reason Cards
    reason1Title: "Less stress, more control",
    reason1Subtitle: "Know exactly what to do each day.",
    reason1Point1: "Daily view with your priorities clear.",
    reason1Point2: "Calendar with visible due dates.",
    reason1Point3: "Indicators of what's due soon.",
    reason2Title: "Organize your semester",
    reason2Subtitle: "Plan assignments, exams and projects.",
    reason2Point1: "Labels by subject or course.",
    reason2Point2: "Reminders before each deadline.",
    reason2Point3: "Notes and files in each task.",
    reason3Title: "Simple and reliable",
    reason3Subtitle: "No complications, just what you need.",
    reason3Point1: "Clean and easy-to-use interface.",
    reason3Point2: "Works in light and dark mode.",
    reason3Point3: "Support available if you have questions.",
    
    // Pricing Section
    pricingLabel: "Plans",
    pricingTitle: "Free forever. Optional upgrades.",
    pricingDescription: "GTM is and will be free for all students. If you want to support the project and get extra features, you can do so with a one-time payment.",
    
    // Student Plan
    planStudentName: "Student",
    planStudentBadge: "Free forever",
    planStudentPrice: "$0",
    planStudentDesc: "Everything you need to organize your academic life without paying anything.",
    planStudentFeature1: "Unlimited tasks and subtasks",
    planStudentFeature2: "Labels by subject and priority",
    planStudentFeature3: "Weekly and monthly calendar",
    planStudentFeature4: "Basic reminders",
    planStudentFeature5: "Basic attachments",
    planStudentCta: "Start free",
    
    // Contributor Plan
    planContributorName: "Contributor",
    planContributorBadge: "One-time payment",
    planContributorPrice: "$4",
    planContributorPriceSuffix: "once",
    planContributorDesc: "Support GTM development and unlock additional features forever.",
    planContributorFeature1: "Everything in Student plan",
    planContributorFeature2: "Unlimited reminders per task",
    planContributorFeature3: "Extended attachments",
    planContributorFeature4Coming: "Coming soon:",
    planContributorFeature4: "AI Integration",
    planContributorCta: "Contribute",
    planContributorNote: "Your support helps keep GTM free for everyone.",
    
    // Contact Section
    contactLabel: "Have questions?",
    contactTitle: "Write to us anytime",
    contactDescription: "If you have questions about how to use GTM or want to suggest improvements, we're here to help. Fast response and no hassle.",
    contactCtaEmail: "Send email",
    contactCtaGithub: "View repository",
    contactInfoTitle: "Contact",
    contactInfoEmail: "Email: jaredjosue888@gmail.com",
    contactInfoGithub: "GitHub: github.com/JaredChR",
    contactInfoResponse: "I respond within 24 hours.",
    
    // Final CTA Section
    ctaTitle: "Start organizing your studies today",
    ctaDescription: "Create your account in less than 2 minutes, add your subjects as labels and let GTM help you never miss a deadline.",
    ctaButton: "Start now",

    // Auth - Login
    authAppName: "Modern Task Manager",
    authSecurityNote: "Your information is protected. We never share your data.",
    authLoginTitle: "Sign in",
    authLoginDescription: "Sign in with your credentials to manage your tasks.",
    authCreateAccount: "Create account",
    authEmailLabel: "Email",
    authPasswordLabel: "Password",
    authLoginButton: "Sign in",
    authLoginLoading: "Validating...",
    authLoginError: "Could not sign in. Please try again.",
    authOrLoginWith: "Or sign in with your email",
    authEmailPlaceholder: "you@email.com",
    authPasswordPlaceholder: "Enter your password",
    authForgotPassword: "Forgot your password?",

    // Auth - Forgot Password
    authForgotPasswordTitle: "Reset password",
    authForgotPasswordDescription: "Enter your email address and we'll send you instructions to reset your password.",
    authForgotPasswordButton: "Send instructions",
    authForgotPasswordLoading: "Sending...",
    authForgotPasswordSuccess: "If an account exists with that email, you will receive instructions to reset your password.",
    authBackToLogin: "Back to login",
    authResetTitle: "Set a new password",
    authResetDescription: "Enter a new password for your account.",
    authResetNewPassword: "New password",
    authResetButton: "Save password",
    authResetLoading: "Saving...",
    authResetSuccess: "Password updated. You can now sign in.",
    authResetError: "Could not reset the password.",
    authResetInvalidToken: "The recovery link is invalid or incomplete.",
    profileDeleteAccountTitle: "Delete account",
    profileDeleteAccountDescription: "Your tasks, labels, attachments and sessions will be permanently deleted.",
    profileCurrentPassword: "Current password",
    profileDeleteAccountConfirm: "I confirm that I want to permanently delete my account",
    profileDeleteAccountValidation: "You must confirm the deletion and enter your current password.",
    profileDeleteAccountButton: "Delete account",
    profileDeleteAccountLoading: "Deleting…",
    profileDeleteAccountError: "Could not delete the account.",
    profileEyebrow: "Profile",
    profileHeading: "User preferences",
    profileSubheading: "Manage your personal information, security and active sessions.",
    profileSummaryTitle: "User details",
    profileSummaryDescription: "Your account information.",
    profileEmail: "Email",
    profileTimezone: "Time zone",
    profileTimezoneUnset: "Not configured",
    profileRoles: "Roles",
    profileEditTitle: "Edit profile",
    profileEditDescription: "Update your display name and time zone.",
    profileDisplayNameLabel: "Display name",
    profileDisplayNamePlaceholder: "Your name",
    profileTimezoneHelp: "Use a valid IANA zone, for example America/Costa_Rica.",
    profileSaveButton: "Save changes",
    profileSaving: "Saving...",
    profileSaveSuccess: "Profile updated successfully.",
    profileSaveError: "Could not update the profile.",
    profileValidationName: "Enter a name of up to 120 characters.",
    profileValidationTimezone: "Select a valid time zone.",
    profilePasswordTitle: "Change password",
    profilePasswordDescription: "Changing it will close all active sessions.",
    profileNewPassword: "New password",
    profileConfirmPassword: "Confirm password",
    profilePasswordButton: "Change password",
    profilePasswordSaving: "Changing...",
    profilePasswordSuccess: "Password updated. Please sign in again.",
    profilePasswordError: "Could not change the password.",
    profilePasswordMismatch: "Passwords do not match.",
    profilePasswordMin: "Password must be at least 8 characters.",
    profilePasswordSame: "The new password must be different from the current one.",
    profileSessionsTitle: "Active sessions",
    profileSessionsDescription: "Review and revoke signed-in devices.",
    profileSessionsLoading: "Loading sessions...",
    profileSessionsError: "Could not load sessions.",
    profileSessionsEmpty: "No active sessions.",
    profileSessionsCurrent: "Current session",
    profileSessionsCreated: "Created",
    profileSessionsExpires: "Expires",
    profileSessionsRevoke: "Revoke",
    profileSessionsRevoking: "Revoking...",
    profileSessionsRevokeAll: "Close all sessions",
    profileSessionsRevokeAllLoading: "Closing sessions...",
    profileSessionsRevokeAllSuccess: "Active sessions were closed.",
    profileSessionsRevokeSuccess: "Session revoked.",
    profileSessionsRevokeError: "Could not revoke the session.",
    profileLoading: "Loading profile...",
    profileLoadError: "Could not load the profile.",
    profileRetry: "Retry",

    // Auth - Register
    authRegisterTitle: "Create account",
    authRegisterDescription: "Sign up to start organizing your tasks.",
    authAlreadyHaveAccount: "Already have an account?",
    authUsernameLabel: "Username",
    authUsernamePlaceholder: "Choose a username",
    authConfirmPasswordLabel: "Confirm password",
    authConfirmPasswordPlaceholder: "Repeat your password",
    authRegisterButton: "Sign up",
    authRegisterLoading: "Creating account...",
    authRegisterError: "Could not create account. Please try again.",
    authPasswordHint: "Password must be at least 8 characters. Avoid reusing passwords from other services.",
    authOrRegisterWith: "Or create your account with email",

    // Auth - Validation
    authValidationEmailInvalid: "Please enter a valid email address",
    authValidationPasswordMin: "Password must be at least 8 characters",
    authValidationUsernameMin: "Username must be at least 2 characters",
    authValidationUsernameMax: "Username cannot exceed 80 characters",
    authValidationPasswordsMismatch: "Passwords do not match",

    // Auth - OAuth
    authContinueWithGoogle: "Continue with Google",
    authOpeningGoogle: "Opening Google...",
    authContinueWithGitHub: "Continue with GitHub",
    authOpeningGitHub: "Opening GitHub...",
    authOauthError: "Could not start OAuth flow. Please try again.",

    // Auth - Backend errors
    authErrorEmailExists: "A user with this email already exists.",
    authErrorInvalidCredentials: "Invalid credentials.",
    authErrorUserInactive: "User is not active.",
    authErrorInvalidToken: "Invalid token.",
    authErrorRefreshTokenInvalid: "Refresh token is invalid.",
    authErrorRefreshTokenExpired: "Refresh token has been revoked or expired.",
    authErrorUserDeactivated: "User is deactivated.",
    authErrorNoAuthCodeOrToken: "No authorization code or access token received.",

    // Auth - Callback
    authConnectingWith: "Connecting with",
    authAuthError: "Authentication error",
    authValidatingSession: "We are validating the session with the selected provider.",
    authBackToHome: "Back to home",
    authValidatingCredentials: "Validating credentials...",
    authProviderNotSupported: "Authentication provider not supported.",
    authProviderCancelled: "The provider cancelled authentication.",
    authNoAuthCode: "No authorization code received. Please try again.",
    authStateMismatch: "Request state mismatch. Please start the process again.",
    authSuccess: "Authentication successful. Redirecting to your dashboard...",
    authCouldNotComplete: "Could not complete login. Please try again.",
    authGoToLogin: "Go to login",
    authRetry: "Retry",

    // Auth - TOS Acceptance
    authAcceptTos: "I agree to the",
    authTermsOfService: "Terms of Service",
    authMustAcceptTos: "You must accept the Terms of Service to continue.",

    // Terms of Service Page
    tosTitle: "Terms of Service",
    tosLastUpdated: "Last updated",
    tosBackToHome: "Back to home",
    tosIntroTitle: "1. Introduction",
    tosIntroText: "Welcome to GTM (Modern Task Manager). These Terms of Service govern your use of our platform. By creating an account or using our services, you agree to comply with these terms.",
    tosAcceptanceTitle: "2. Acceptance of Terms",
    tosAcceptanceText: "By accessing or using GTM, you confirm that you have read, understood, and agreed to these Terms of Service. If you do not agree with any part of these terms, you should not use the service.",
    tosServiceUseTitle: "3. Use of Service",
    tosServiceUseText: "GTM is a productivity tool designed to help you organize tasks, reminders, and projects. By using the service, you agree to:",
    tosServiceUseItem1: "Provide accurate and up-to-date information during registration.",
    tosServiceUseItem2: "Maintain the confidentiality of your login credentials.",
    tosServiceUseItem3: "Not use the service for illegal or unauthorized purposes.",
    tosServiceUseItem4: "Not attempt to access other users' accounts without authorization.",
    tosAccountTitle: "4. User Account",
    tosAccountText: "You are responsible for all activities that occur under your account. You must notify us immediately if you detect any unauthorized use. We reserve the right to suspend or delete accounts that violate these terms.",
    tosPrivacyTitle: "5. Privacy and Data",
    tosPrivacyText: "We respect your privacy. The data you store in GTM belongs to you. We do not sell or share your personal information with third parties. We use industry-standard security measures to protect your data.",
    tosIntellectualTitle: "6. Intellectual Property",
    tosIntellectualText: "GTM is an open source project; its code and functionality are available publicly. The user database (personal data and credentials) is not part of the open source code and remains private. The content you create and store on the platform remains your property.",
    tosLiabilityTitle: "7. Limitation of Liability",
    tosLiabilityText: "GTM is provided \"as is\" without warranties of any kind. We will not be liable for data loss, service interruptions, or indirect damages arising from the use of the platform.",
    tosModificationsTitle: "8. Modifications",
    tosModificationsText: "We reserve the right to modify these terms at any time. Modifications will take effect immediately upon publication. Continued use of the service constitutes acceptance of the modified terms.",
    tosContactTitle: "9. Contact",
    tosContactText: "If you have questions about these Terms of Service, you can contact us at:",
  },
};

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const STORAGE_KEY = "gtm_lang";
const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("es");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored === "es" || stored === "en") {
      // Restaurar la preferencia tras hidratar evita divergencias con el HTML del servidor.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLangState(stored);
    }
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const t = (key: string) => translations[lang][key] || key;

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
    }),
    [lang],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage debe usarse dentro de LanguageProvider");
  }
  return ctx;
}
