/**
 * Tipos de transporte de la API v2 de GTM.
 *
 * ARCHIVO GENERADO: no editar a mano. Se genera desde openapi/gtm-api-v2.json
 * con `pnpm openapi:types`. Para actualizar el snapshot desde la API en
 * ejecución: `pnpm openapi:snapshot`. Ver docs/adr/0005-tipos-desde-openapi.md.
 */

export interface paths {
    "/api/v2/adjuntos/tarea/{tareaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener adjuntos de una tarea
         * @description Muestra todos los archivos adjuntos de una tarea.
         */
        get: operations["obtenerAdjuntosPorTarea"];
        put?: never;
        /** Subir un archivo adjunto a una tarea */
        post: operations["subirAdjunto"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/adjuntos/{adjuntoId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Eliminar archivo adjunto
         * @description Elimina un archivo del sistema y de la base de datos.
         */
        delete: operations["eliminarAdjunto_1"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/adjuntos/{adjuntoId}/descargar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Descargar archivo adjunto
         * @description Descarga el archivo seleccionado.
         */
        get: operations["descargarAdjunto_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/admin/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Consultar estado sanitizado del backend (ADMIN) */
        get: operations["health"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/csrf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener token CSRF para escrituras */
        get: operations["csrf"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/cuenta/eliminar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Eliminar la cuenta autenticada */
        post: operations["eliminarCuenta"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/identidades": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Listar los proveedores OAuth vinculados a la cuenta autenticada */
        get: operations["identidades"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/identidades/{provider}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Desvincular un proveedor OAuth de la cuenta autenticada */
        delete: operations["desvincularIdentidad"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Iniciar sesión y crear cookies HttpOnly */
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cerrar sesión y revocar el refresh token */
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/oauth/{provider}/callback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Completar callback OAuth con state y PKCE */
        post: operations["oauthCallback"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/oauth/{provider}/link/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Iniciar vinculación OAuth para la cuenta autenticada */
        post: operations["oauthLinkStart"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/oauth/{provider}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Iniciar flujo OAuth con state y PKCE gestionados por el servidor */
        get: operations["oauthStart"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/recuperacion": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Solicitar recuperación de contraseña */
        post: operations["recuperacion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Renovar sesión rotando el refresh token */
        post: operations["refresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/registro": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Registrar usuario */
        post: operations["registrar"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/restablecer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Restablecer contraseña con token de un solo uso */
        post: operations["restablecer"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/sesion": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtener la sesión actual */
        get: operations["sesion"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/sesiones": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Listar sesiones activas del usuario */
        get: operations["sesiones"];
        put?: never;
        post?: never;
        /** Revocar todas las sesiones activas */
        delete: operations["revocarTodasLasSesiones"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/auth/sesiones/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Revocar una sesión propia */
        delete: operations["revocarSesion"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/etiquetas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener todas las etiquetas del usuario
         * @description Lista completa de etiquetas personalizadas.
         */
        get: operations["obtenerEtiquetas_1"];
        put?: never;
        /**
         * Crear nueva etiqueta
         * @description Crea una etiqueta con nombre y color hexadecimal unicos.
         */
        post: operations["crearEtiqueta_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/etiquetas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener etiqueta por ID
         * @description Detalle de una etiqueta especifica.
         */
        get: operations["obtenerEtiquetaPorId"];
        /**
         * Actualizar etiqueta
         * @description Modifica el nombre y color de una etiqueta.
         */
        put: operations["actualizarEtiqueta"];
        post?: never;
        /**
         * Eliminar etiqueta
         * @description Elimina una etiqueta y la desvincula de todas las tareas.
         */
        delete: operations["eliminarEtiqueta"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/recordatorios": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Listar recordatorios del usuario */
        get: operations["listar"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/recordatorios/tarea/{tareaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Listar recordatorios de una tarea */
        get: operations["listarPorTarea"];
        put?: never;
        /** Crear recordatorio interno para una tarea */
        post: operations["crear"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/recordatorios/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Eliminar un recordatorio propio */
        delete: operations["eliminar"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/recordatorios/{id}/leer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Marcar recordatorio notificado como leído */
        patch: operations["marcarLeido"];
        trace?: never;
    };
    "/api/v2/subtareas/tarea/{tareaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener subtareas de una tarea
         * @description Muestra todas las subtareas de una tarea especifica.
         */
        get: operations["obtenerSubtareasPorTarea"];
        put?: never;
        /**
         * Crear subtarea
         * @description Agrega una nueva subtarea a una tarea existente.
         */
        post: operations["crearSubtarea"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/subtareas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Actualizar subtarea
         * @description Modifica el titulo o estado de completado de una subtarea.
         */
        put: operations["actualizarSubtarea"];
        post?: never;
        /**
         * Eliminar subtarea
         * @description Elimina una subtarea.
         */
        delete: operations["eliminarSubtarea"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/tareas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener todas las tareas
         * @description Lista paginada de tareas del usuario, ordenadas por fecha de creacion (DESC por defecto).
         */
        get: operations["obtenerTareas_1"];
        put?: never;
        /**
         * Crear nueva tarea
         * @description Crea una tarea con estado PENDIENTE por defecto.
         */
        post: operations["crearTarea_1"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/tareas/buscar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Buscar tareas por texto
         * @description Busqueda en titulo y descripcion de las tareas del usuario.
         */
        get: operations["buscarTareas"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/tareas/calendario": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener tareas en rango de calendario
         * @description Tareas del usuario con vencimiento entre desde y hasta, excluyendo canceladas y ordenadas por fecha.
         */
        get: operations["obtenerTareasCalendario_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/tareas/estadisticas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener estadisticas de tareas
         * @description Conteo de tareas por estado para el usuario.
         */
        get: operations["obtenerEstadisticas_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/tareas/etiqueta/{etiquetaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener tareas por etiqueta
         * @description Lista de tareas asociadas a una etiqueta especifica.
         */
        get: operations["obtenerTareasPorEtiqueta"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/tareas/filtrar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Filtrar tareas
         * @description Filtra por estado, prioridad y/o titulo.
         */
        get: operations["filtrarTareas_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/tareas/proximas-vencer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener tareas proximas a vencer
         * @description Lista de tareas PENDIENTE que vencen en los proximos N dias.
         */
        get: operations["obtenerTareasProximasVencer"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v2/tareas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener una tarea por ID
         * @description Detalle completo de una tarea.
         */
        get: operations["obtenerTareaPorId_1"];
        /**
         * Actualizar tarea
         * @description Modifica los campos de una tarea existente.
         */
        put: operations["actualizarTarea_2"];
        post?: never;
        /**
         * Eliminar tarea
         * @description Elimina una tarea y todas sus subtareas y adjuntos asociados.
         */
        delete: operations["eliminarTarea_1"];
        options?: never;
        head?: never;
        /**
         * Actualizar tarea
         * @description Modifica los campos de una tarea existente.
         */
        patch: operations["actualizarTarea_3"];
        trace?: never;
    };
    "/api/v2/usuarios/cambiar-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Cambiar contrasena
         * @description Modifica la contrasena del usuario autenticado.
         */
        patch: operations["cambiarPassword"];
        trace?: never;
    };
    "/api/v2/usuarios/perfil": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtener perfil del usuario autenticado
         * @description Informacion completa del usuario.
         */
        get: operations["obtenerPerfil_1"];
        /**
         * Actualizar perfil de usuario
         * @description Modificar nombre y zona horaria.
         */
        put: operations["actualizarPerfil_1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ActualizarTareaRequest: {
            /** @example Agregar gráfico de latencia por endpoint */
            descripcion?: string | null;
            /**
             * @description Estado de la tarea
             * @enum {string}
             */
            estado?: "PENDIENTE" | "COMPLETADA" | "CANCELADA";
            /** @description IDs de etiquetas asociadas; [] elimina todas */
            etiquetasIds?: number[];
            /**
             * Format: date-time
             * @description Fecha de vencimiento en ISO; null explícito la elimina
             * @example 2025-12-31T12:00:00
             */
            fechaVencimiento?: string | null;
            /**
             * @description Prioridad de la tarea
             * @enum {string}
             */
            prioridad?: "BAJA" | "MEDIA" | "ALTA";
            /** @example Actualizar dashboard de métricas */
            titulo?: string;
            /**
             * Format: int64
             * @description Versión de la tarea leída por el cliente (control optimista, ADR-0005). Si se envía y no coincide con la actual, la API responde 409 CONCURRENT_MODIFICATION. Si se omite, la edición se aplica sobre la versión vigente.
             * @example 3
             */
            version?: number | null;
        };
        ActualizarUsuarioRequest: {
            /**
             * @description Nombre de usuario a mostrar
             * @example Juan Perez
             */
            nombreUsuario?: string;
            /**
             * @description Zona horaria IANA
             * @example America/Costa_Rica
             */
            zonaHoraria?: string;
        };
        AdjuntoDto: {
            /**
             * Format: int64
             * @example 1
             */
            id: number;
            /**
             * @description Tipo MIME del archivo
             * @example application/pdf
             */
            mimeType: string;
            /**
             * @description Nombre original del archivo
             * @example reporte.pdf
             */
            nombre: string;
            /**
             * Format: int64
             * @description Tamaño del archivo en bytes
             * @example 2048
             */
            sizeBytes: number;
            /**
             * Format: date-time
             * @description Fecha de carga
             */
            updatedAt: string;
        };
        /** @description Estado sanitizado del backend */
        AdminHealthDto: {
            /**
             * Format: date-time
             * @description Instante UTC de la consulta
             */
            checkedAt?: string;
            /** @description Estado por componente sin detalles sensibles */
            components?: {
                [key: string]: string;
            };
            /** @example UP */
            status?: string;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponse: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: unknown;
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseAdjuntoDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["AdjuntoDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseAdminHealthDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["AdminHealthDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseEstadisticasDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["EstadisticasDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseEtiquetaDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["EtiquetaDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseListAdjuntoDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["AdjuntoDto"][];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseListEtiquetaDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["EtiquetaDto"][];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseListOAuthProvider: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: ("GOOGLE" | "GITHUB")[];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseListRecordatorioDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["RecordatorioDto"][];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseListSesionActivaDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["SesionActivaDto"][];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseListSubtareaDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["SubtareaDto"][];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseListTareaDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["TareaDto"][];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseMapStringString: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: {
                [key: string]: string;
            };
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseOAuthStartResponse: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["OAuthStartResponse"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponsePageResponseTareaDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["PageResponseTareaDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseRecordatorioDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["RecordatorioDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseSubtareaDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["SubtareaDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseTareaDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["TareaDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseUsuarioDto: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: components["schemas"]["UsuarioDto"];
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        /** @description Respuesta estandar de la API. success=true cuando la operacion fue exitosa. */
        ApiResponseVoid: {
            /**
             * @description Código estable del error cuando success=false (ADR-0009). Es el campo contractual; message es informativo y puede cambiar.
             * @example CONCURRENT_MODIFICATION
             */
            codigo?: string | null;
            /** @description Payload principal de la respuesta. */
            data?: unknown;
            /** @description Detalles adicionales de error cuando success=false. */
            errors?: unknown;
            /**
             * @description Mensaje informativo o de error.
             * @example Operacion realizada con exito
             */
            message?: string;
            /**
             * @description Indica si la operacion fue exitosa.
             * @example true
             */
            success?: boolean;
        };
        CambiarPasswordRequest: {
            /**
             * @description Contraseña actual del usuario
             * @example OldP@ssw0rd
             */
            contrasenaActual: string;
            /**
             * @description Nueva contraseña (min 8 caracteres)
             * @example Nuev0P@ss!
             */
            nuevaContrasena: string;
        };
        CrearRecordatorioRequest: {
            /**
             * Format: date-time
             * @description Fecha y hora UTC del recordatorio
             * @example 2026-12-20T15:00:00
             */
            programadoPara: string;
        };
        CrearTareaRequest: {
            /** @example Incluir endpoint de reportes y métricas */
            descripcion?: string;
            /** @description IDs de etiquetas asociadas */
            etiquetasIds?: number[];
            /**
             * Format: date-time
             * @description Fecha de vencimiento en ISO
             * @example 2025-12-31T12:00:00
             */
            fechaVencimiento?: string;
            /**
             * @description Prioridad de la tarea
             * @enum {string}
             */
            prioridad?: "BAJA" | "MEDIA" | "ALTA";
            /** @example Preparar demo */
            titulo: string;
        };
        CsrfToken: {
            headerName?: string;
            parameterName?: string;
            token?: string;
        };
        EliminarCuentaRequest: {
            passwordActual: string;
        };
        EstadisticasDto: {
            /**
             * Format: int64
             * @description Cantidad de tareas canceladas
             * @example 5
             */
            canceladas: number;
            /**
             * Format: int64
             * @description Cantidad de tareas completadas
             * @example 30
             */
            completadas: number;
            /**
             * Format: int64
             * @description Cantidad de tareas pendientes
             * @example 12
             */
            pendientes: number;
            /**
             * Format: int64
             * @description Total de tareas
             * @example 47
             */
            total: number;
        };
        EtiquetaDto: {
            /**
             * @description Color en formato hexadecimal
             * @example #FF0000
             */
            colorHex: string;
            /**
             * Format: int64
             * @example 1
             */
            id?: number;
            /**
             * @description Nombre de la etiqueta
             * @example Urgente
             */
            nombre: string;
        };
        /** @description Solicitud de inicio de sesión con email y contraseña. */
        LoginRequest: {
            /**
             * Format: email
             * @description Email del usuario
             * @example admin@example.com
             */
            email: string;
            /**
             * @description Contraseña en texto plano
             * @example password123.
             */
            password: string;
        };
        /** @description Callback OAuth con código y state */
        OAuthCallbackRequest: {
            /** @description Authorization code del proveedor */
            code: string;
            /** @description State generado por el servidor */
            state: string;
        };
        /** @description Inicio de flujo OAuth gestionado por el servidor */
        OAuthStartResponse: {
            /** @description URL de autorización del proveedor con state y code_challenge */
            authorizationUrl?: string;
            /** @example google */
            provider?: string;
        };
        /** @description Respuesta paginada estándar. */
        PageResponseTareaDto: {
            /** @description Elementos de la página solicitada. */
            content: components["schemas"]["TareaDto"][];
            /**
             * @description Indica si es la última página.
             * @example false
             */
            last: boolean;
            /**
             * Format: int32
             * @description Número de página (0-based).
             * @example 0
             */
            pageNumber: number;
            /**
             * Format: int32
             * @description Tamaño de página solicitado.
             * @example 20
             */
            pageSize: number;
            /**
             * Format: int64
             * @description Total de elementos disponibles.
             * @example 125
             */
            totalElements: number;
            /**
             * Format: int32
             * @description Total de páginas disponibles.
             * @example 7
             */
            totalPages: number;
        };
        RecordatorioDto: {
            /** Format: date-time */
            createdAt: string;
            /**
             * @example PENDIENTE
             * @enum {string}
             */
            estado: "PENDIENTE" | "NOTIFICADO" | "LEIDO" | "CANCELADO";
            /**
             * Format: int64
             * @example 1
             */
            id: number;
            /** Format: date-time */
            leidoEn: string | null;
            /** Format: date-time */
            notificadoEn: string | null;
            /**
             * Format: date-time
             * @description Programación en UTC
             * @example 2026-12-20T15:00:00
             */
            programadoPara: string;
            /**
             * Format: int64
             * @example 10
             */
            tareaId: number;
        };
        /** @description Solicitud de registro de usuario. */
        RegistroRequest: {
            /**
             * Format: email
             * @description Email único del usuario
             * @example nuevo@example.com
             */
            email: string;
            /**
             * @description Nombre visible del usuario
             * @example Usuario GTM
             */
            nombreUsuario?: string;
            /**
             * @description Contraseña en texto plano
             * @example PasswordSegura1!
             */
            password: string;
            /** @description Token de Cloudflare Turnstile para verificación */
            turnstileToken: string;
            /**
             * @description Zona horaria preferida
             * @example America/Costa_Rica
             */
            zonaHoraria?: string;
        };
        RestablecerPasswordRequest: {
            nuevaPassword: string;
            token: string;
        };
        RolDto: {
            /**
             * Format: int64
             * @example 1
             */
            id: number;
            /**
             * @description Nombre del rol
             * @example USER
             */
            nombreRol: string;
        };
        /** @description Sesión activa del usuario autenticado */
        SesionActivaDto: {
            /**
             * @description Indica si corresponde a la sesión actual
             * @example true
             */
            actual: boolean;
            /**
             * Format: date-time
             * @description Fecha de creación en UTC
             * @example 2026-12-14T15:00:00
             */
            creadaEn: string;
            /**
             * Format: date-time
             * @description Fecha de expiración en UTC
             * @example 2027-01-13T15:00:00
             */
            expiraEn: string;
            /**
             * Format: int64
             * @description Identificador público de la sesión
             * @example 12
             */
            id: number;
        };
        SolicitudRecuperacionRequest: {
            /** Format: email */
            email: string;
        };
        SubtareaDto: {
            /**
             * @description Estado de completado
             * @example false
             */
            completada?: boolean;
            /**
             * Format: int64
             * @example 1
             */
            id?: number;
            /**
             * @description Titulo de la subtarea
             * @example Crear script de backup incremental
             */
            titulo: string;
        };
        TareaDto: {
            /** Format: date-time */
            createdAt: string;
            /**
             * @description Descripcion detallada
             * @example Hacer backup incremental de la base de datos
             */
            descripcion: string | null;
            /**
             * @description Estado actual de la tarea
             * @enum {string}
             */
            estado: "PENDIENTE" | "COMPLETADA" | "CANCELADA";
            /** @description Etiquetas asociadas */
            etiquetas: components["schemas"]["EtiquetaDto"][];
            /**
             * @description Fecha de vencimiento en formato ISO
             * @example 2025-12-31T23:59:59
             */
            fechaVencimiento: string | null;
            /**
             * Format: int64
             * @example 1
             */
            id: number;
            /**
             * @description Prioridad de la tarea
             * @enum {string}
             */
            prioridad: "BAJA" | "MEDIA" | "ALTA";
            /**
             * @description Titulo de la tarea
             * @example Realizar backup semanal
             */
            titulo: string;
            /** Format: date-time */
            updatedAt: string;
            /**
             * Format: int64
             * @description Versión para detección de conflictos de edición
             */
            version: number;
        };
        UsuarioDto: {
            /**
             * @description Indica si la cuenta está activa
             * @example true
             */
            activo: boolean;
            /**
             * @description Correo electrónico
             * @example user@example.com
             */
            email: string;
            /**
             * Format: int64
             * @example 1
             */
            id: number;
            /**
             * @description Nombre de usuario para mostrar
             * @example Juan Perez
             */
            nombreUsuario: string | null;
            /** @description Roles asociados al usuario */
            roles: components["schemas"]["RolDto"][];
            /**
             * @description Zona horaria IANA
             * @example America/Costa_Rica
             */
            zonaHoraria: string | null;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    obtenerAdjuntosPorTarea: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la tarea
                 * @example 10
                 */
                tareaId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Adjuntos obtenidos */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListAdjuntoDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Tarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    subirAdjunto: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la tarea
                 * @example 10
                 */
                tareaId: number;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    /** Format: binary */
                    file: string;
                };
            };
        };
        responses: {
            /** @description Archivo subido */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAdjuntoDto"];
                };
            };
            /** @description Archivo invalido */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Tarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    eliminarAdjunto_1: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID del adjunto
                 * @example 5
                 */
                adjuntoId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Adjunto eliminado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Adjunto no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    descargarAdjunto_1: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID del adjunto
                 * @example 5
                 */
                adjuntoId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Archivo descargado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": string;
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Adjunto no encontrado */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    health: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseAdminHealthDto"];
                };
            };
        };
    };
    csrf: {
        parameters: {
            query: {
                csrfToken: components["schemas"]["CsrfToken"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseMapStringString"];
                };
            };
        };
    };
    eliminarCuenta: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EliminarCuentaRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    identidades: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListOAuthProvider"];
                };
            };
        };
    };
    desvincularIdentidad: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUsuarioDto"];
                };
            };
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: {
                gtm_refresh?: string;
            };
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    oauthCallback: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                provider: string;
            };
            cookie?: {
                gtm_oauth_state?: string;
                gtm_refresh?: string;
            };
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OAuthCallbackRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUsuarioDto"];
                };
            };
        };
    };
    oauthLinkStart: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOAuthStartResponse"];
                };
            };
        };
    };
    oauthStart: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseOAuthStartResponse"];
                };
            };
        };
    };
    recuperacion: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SolicitudRecuperacionRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    refresh: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: {
                gtm_refresh?: string;
            };
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUsuarioDto"];
                };
            };
        };
    };
    registrar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegistroRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUsuarioDto"];
                };
            };
        };
    };
    restablecer: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RestablecerPasswordRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    sesion: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUsuarioDto"];
                };
            };
        };
    };
    sesiones: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: {
                gtm_refresh?: string;
            };
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListSesionActivaDto"];
                };
            };
        };
    };
    revocarTodasLasSesiones: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    revocarSesion: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: {
                gtm_refresh?: string;
            };
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    obtenerEtiquetas_1: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Etiquetas obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListEtiquetaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    crearEtiqueta_1: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EtiquetaDto"];
            };
        };
        responses: {
            /** @description Etiqueta creada */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEtiquetaDto"];
                };
            };
            /** @description Datos invalidos / duplicados */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    obtenerEtiquetaPorId: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la etiqueta
                 * @example 3
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Etiqueta encontrada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEtiquetaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Etiqueta no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    actualizarEtiqueta: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la etiqueta
                 * @example 3
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EtiquetaDto"];
            };
        };
        responses: {
            /** @description Etiqueta actualizada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEtiquetaDto"];
                };
            };
            /** @description Datos invalidos / duplicados */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Etiqueta no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    eliminarEtiqueta: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la etiqueta
                 * @example 3
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Etiqueta eliminada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Etiqueta no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    listar: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListRecordatorioDto"];
                };
            };
        };
    };
    listarPorTarea: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tareaId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListRecordatorioDto"];
                };
            };
        };
    };
    crear: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tareaId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CrearRecordatorioRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseRecordatorioDto"];
                };
            };
        };
    };
    eliminar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
        };
    };
    marcarLeido: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseRecordatorioDto"];
                };
            };
        };
    };
    obtenerSubtareasPorTarea: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la tarea
                 * @example 10
                 */
                tareaId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Subtareas obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListSubtareaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Tarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    crearSubtarea: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la tarea
                 * @example 10
                 */
                tareaId: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubtareaDto"];
            };
        };
        responses: {
            /** @description Subtarea creada */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSubtareaDto"];
                };
            };
            /** @description Datos invalidos */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Tarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    actualizarSubtarea: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la subtarea
                 * @example 15
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubtareaDto"];
            };
        };
        responses: {
            /** @description Subtarea actualizada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseSubtareaDto"];
                };
            };
            /** @description Datos invalidos */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Subtarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    eliminarSubtarea: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path: {
                /**
                 * @description ID de la subtarea
                 * @example 15
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Subtarea eliminada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Subtarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    obtenerTareas_1: {
        parameters: {
            query?: {
                /**
                 * @description Numero de pagina (0-based)
                 * @example 0
                 */
                page?: number;
                /**
                 * @description Tamano de pagina
                 * @example 10
                 */
                size?: number;
                /**
                 * @description Campo para ordenar
                 * @example createdAt
                 */
                sortBy?: string;
                /**
                 * @description Direccion de orden
                 * @example DESC
                 */
                direction?: string;
                /** @description Filtrar por estado */
                estado?: "PENDIENTE" | "COMPLETADA" | "CANCELADA";
                /** @description Filtrar por prioridad */
                prioridad?: "BAJA" | "MEDIA" | "ALTA";
                /** @description Filtrar por etiqueta */
                etiquetaId?: number;
                /** @description Texto a buscar en titulo/descripcion */
                search?: string;
                /** @description Vencimiento desde (ISO-8601 UTC u offset) */
                desde?: string;
                /** @description Vencimiento hasta (ISO-8601 UTC u offset) */
                hasta?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tareas obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePageResponseTareaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    crearTarea_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CrearTareaRequest"];
            };
        };
        responses: {
            /** @description Tarea creada */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTareaDto"];
                };
            };
            /** @description Datos invalidos */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    buscarTareas: {
        parameters: {
            query: {
                /**
                 * @description Texto a buscar
                 * @example login
                 */
                texto: string;
                /**
                 * @description Numero de pagina (0-based)
                 * @example 0
                 */
                page?: number;
                /**
                 * @description Tamano de pagina
                 * @example 10
                 */
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Busqueda completada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePageResponseTareaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    obtenerTareasCalendario_1: {
        parameters: {
            query: {
                /**
                 * @description Fecha/hora inicial ISO-8601 UTC u offset
                 * @example 2026-12-01T06:00:00Z
                 */
                desde: string;
                /**
                 * @description Fecha/hora final ISO-8601 UTC u offset
                 * @example 2027-01-01T05:59:59Z
                 */
                hasta: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListTareaDto"];
                };
            };
        };
    };
    obtenerEstadisticas_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Estadisticas obtenidas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseEstadisticasDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    obtenerTareasPorEtiqueta: {
        parameters: {
            query?: {
                /**
                 * @description Numero de pagina (0-based)
                 * @example 0
                 */
                page?: number;
                /**
                 * @description Tamano de pagina
                 * @example 10
                 */
                size?: number;
            };
            header?: never;
            path: {
                /**
                 * @description ID de la etiqueta
                 * @example 5
                 */
                etiquetaId: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tareas encontradas */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePageResponseTareaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Etiqueta no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    filtrarTareas_1: {
        parameters: {
            query?: {
                /** @description Estado de la tarea */
                estado?: "PENDIENTE" | "COMPLETADA" | "CANCELADA";
                /** @description Prioridad de la tarea */
                prioridad?: "BAJA" | "MEDIA" | "ALTA";
                /** @description Parte del titulo */
                titulo?: string;
                /**
                 * @description Numero de pagina (0-based)
                 * @example 0
                 */
                page?: number;
                /**
                 * @description Tamano de pagina
                 * @example 10
                 */
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Filtro aplicado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponsePageResponseTareaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    obtenerTareasProximasVencer: {
        parameters: {
            query?: {
                /**
                 * @description Cantidad de dias a futuro
                 * @example 7
                 */
                dias?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Lista obtenida */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseListTareaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    obtenerTareaPorId_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /**
                 * @description ID de la tarea
                 * @example 10
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tarea encontrada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTareaDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Tarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    actualizarTarea_2: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /**
                 * @description ID de la tarea
                 * @example 10
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ActualizarTareaRequest"];
            };
        };
        responses: {
            /** @description Tarea actualizada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTareaDto"];
                };
            };
            /** @description Datos invalidos */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Tarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    eliminarTarea_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /**
                 * @description ID de la tarea
                 * @example 10
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Tarea eliminada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Tarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    actualizarTarea_3: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /**
                 * @description ID de la tarea
                 * @example 10
                 */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ActualizarTareaRequest"];
            };
        };
        responses: {
            /** @description Tarea actualizada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseTareaDto"];
                };
            };
            /** @description Datos invalidos */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description Tarea no encontrada */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    cambiarPassword: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CambiarPasswordRequest"];
            };
        };
        responses: {
            /** @description Contrasena cambiada */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseVoid"];
                };
            };
            /** @description Datos invalidos */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    obtenerPerfil_1: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Perfil obtenido */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUsuarioDto"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
    actualizarPerfil_1: {
        parameters: {
            query?: never;
            header?: {
                Authorization?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ActualizarUsuarioRequest"];
            };
        };
        responses: {
            /** @description Perfil actualizado */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponseUsuarioDto"];
                };
            };
            /** @description Datos invalidos */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
            /** @description No autenticado */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["ApiResponse"];
                };
            };
        };
    };
}
