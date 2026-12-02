// Generated from openapi.json by `pnpm --filter @portflow/contracts generate`.
// Do not edit: change the API, write the contract, then generate again.

export interface paths {
    "/api/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Log in
         * @description Opens an authenticated session for an active user. The session is held by a cookie,
         *     which the browser keeps until it closes. Every refused login returns the same problem,
         *     whatever its reason.
         *
         *     The request must carry `Sec-Fetch-Site: same-origin`, which a browser adds by itself to
         *     the requests of a page of Portflow.
         */
        post: operations["log_in"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the session
         * @description Who is logged in on this browser, and with which role.
         */
        get: operations["get_session"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Health of the service and of its database. */
        get: operations["get_health"];
        put?: never;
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
        /** @enum {string} */
        ComponentStatus: "up" | "down";
        /** @description A field of the request body that is refused, and why. */
        FieldError: {
            code: components["schemas"]["FieldErrorCode"];
            /** @description A JSON Pointer (RFC 6901) to the field in the request body, such as `/tonnage`. */
            pointer: string;
        };
        /**
         * @description Why a field of the request body is refused. The web app maps each value to a label,
         *     shown under the field: a value is never renamed or removed without the two issues of
         *     a contract change. A form, or an endpoint that validates a body, adds the code that
         *     says its refusal precisely when none does (ADR 0021).
         * @enum {string}
         */
        FieldErrorCode: "REQUIRED" | "INVALID_FORMAT" | "OUT_OF_RANGE" | "TOO_LONG";
        HealthResponse: {
            database: components["schemas"]["ComponentStatus"];
            /** @description `up` when every component is up. */
            status: components["schemas"]["ComponentStatus"];
        };
        /** @description The credentials of a login. */
        LoginRequest: {
            /**
             * @description The user email, in any case, with or without spaces around it.
             * @example name@example.com
             */
            email: string;
            /**
             * Format: password
             * @description The password, exactly as typed.
             */
            password: string;
        };
        /** @description The body of every error response of the API. */
        Problem: {
            code: components["schemas"]["ProblemCode"];
            /** @description An explanation in English for the developer, never shown to the user. */
            detail: string;
            /** @description The refused fields of the request body, when `code` is `VALIDATION_FAILED`. */
            errors?: components["schemas"]["FieldError"][];
            /**
             * Format: int32
             * @description The HTTP status code of the response.
             */
            status: number;
            /** @description The reason phrase of the status code. */
            title: string;
            /** @description Always `about:blank`: `code` identifies the error. */
            type: string;
        };
        /**
         * @description The stable identifier of an error. The web app maps each value to a label:
         *     a value is never renamed or removed without the two issues of a contract change.
         * @enum {string}
         */
        ProblemCode: "NOT_FOUND" | "METHOD_NOT_ALLOWED" | "INVALID_REQUEST" | "DATABASE_UNAVAILABLE" | "INTERNAL_ERROR" | "VALIDATION_FAILED" | "LOGIN_FAILED" | "UNAUTHENTICATED";
        /** @enum {string} */
        Role: "organization_admin" | "operations_admin" | "operations_lead" | "observer";
        /** @description The session representation: who is logged in. */
        SessionResponse: {
            first_name: string;
            last_name: string;
            role: components["schemas"]["Role"];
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
    log_in: {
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
            /** @description The session is open */
            204: {
                headers: {
                    /** @description The session cookie, for the browser only */
                    "Set-Cookie"?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description The body is not JSON */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "INVALID_REQUEST",
                     *       "detail": "The body is not a login request",
                     *       "status": 400,
                     *       "title": "Bad Request",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
            /** @description The login failed */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "LOGIN_FAILED",
                     *       "detail": "The email or the password is incorrect",
                     *       "status": 401,
                     *       "title": "Unauthorized",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
            /** @description The request does not come from a page of Portflow */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "INVALID_REQUEST",
                     *       "detail": "The request does not come from a page of Portflow: its Sec-Fetch-Site header must be same-origin",
                     *       "status": 403,
                     *       "title": "Forbidden",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
            /** @description The body is too large */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "INVALID_REQUEST",
                     *       "detail": "The body is not a login request",
                     *       "status": 413,
                     *       "title": "Payload Too Large",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
            /** @description The body is not sent as JSON */
            415: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "INVALID_REQUEST",
                     *       "detail": "The body is not a login request",
                     *       "status": 415,
                     *       "title": "Unsupported Media Type",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
            /** @description The email or the password is missing, or the email is not an email address (`VALIDATION_FAILED`); or one of them is not a text (`INVALID_REQUEST`) */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "VALIDATION_FAILED",
                     *       "detail": "Some fields of the request body are not valid",
                     *       "errors": [
                     *         {
                     *           "code": "INVALID_FORMAT",
                     *           "pointer": "/email"
                     *         }
                     *       ],
                     *       "status": 422,
                     *       "title": "Unprocessable Entity",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "INTERNAL_ERROR",
                     *       "detail": "The server could not handle the request",
                     *       "status": 500,
                     *       "title": "Internal Server Error",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
        };
    };
    get_session: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The logged-in user */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionResponse"];
                };
            };
            /** @description No valid session */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "UNAUTHENTICATED",
                     *       "detail": "This operation needs an authenticated session",
                     *       "status": 401,
                     *       "title": "Unauthorized",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "INTERNAL_ERROR",
                     *       "detail": "The server could not handle the request",
                     *       "status": 500,
                     *       "title": "Internal Server Error",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
        };
    };
    get_health: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The service and its database are up */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HealthResponse"];
                };
            };
            /** @description Internal error */
            500: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "INTERNAL_ERROR",
                     *       "detail": "The server could not handle the request",
                     *       "status": 500,
                     *       "title": "Internal Server Error",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
            /** @description The database does not answer */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    /**
                     * @example {
                     *       "code": "DATABASE_UNAVAILABLE",
                     *       "detail": "The database does not answer",
                     *       "status": 503,
                     *       "title": "Service Unavailable",
                     *       "type": "about:blank"
                     *     }
                     */
                    "application/problem+json": components["schemas"]["Problem"];
                };
            };
        };
    };
}
