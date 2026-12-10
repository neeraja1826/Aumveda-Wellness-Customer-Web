import { supabase } from "./supabase";


// ============================================================
// API BASE URL
// ============================================================

export const API_BASE_URL = String(
    import.meta.env.VITE_API_BASE_URL || ""
).trim().replace(/\/+$/, "");


// ============================================================
// VALIDATE API URL
// ============================================================

if (!API_BASE_URL) {
    throw new Error(
        "VITE_API_BASE_URL is missing from the Customer Web environment."
    );
}


// ============================================================
// REQUEST HELPER
// ============================================================

async function request(
    endpoint,
    options = {}
) {

    // --------------------------------------------------------
    // GET CURRENT SUPABASE SESSION
    // --------------------------------------------------------

    let accessToken = null;

    try {

        const {
            data,
            error,
        } = await supabase.auth.getSession();


        if (!error) {

            accessToken =
                data?.session?.access_token ||
                null;

        }

    }
    catch (error) {

        console.error(
            "Failed to retrieve Supabase session:",
            error
        );

    }


    // --------------------------------------------------------
    // EXTRACT QUERY PARAMETERS
    // --------------------------------------------------------

    const {
        params,
        ...fetchOptions
    } = options;


    // --------------------------------------------------------
    // BUILD API URL
    // --------------------------------------------------------

    let url =
        `${API_BASE_URL}${endpoint}`;


    if (
        params &&
        typeof params === "object"
    ) {

        const searchParams =
            new URLSearchParams();


        Object.entries(params).forEach(
            ([key, value]) => {

                // Ignore empty values
                if (
                    value !== undefined &&
                    value !== null &&
                    value !== ""
                ) {

                    // Support arrays
                    if (
                        Array.isArray(value)
                    ) {

                        value.forEach(
                            (item) => {

                                if (
                                    item !==
                                    undefined &&
                                    item !==
                                    null &&
                                    item !== ""
                                ) {

                                    searchParams.append(
                                        key,
                                        String(item)
                                    );

                                }

                            }
                        );

                    }
                    else {

                        searchParams.append(
                            key,
                            String(value)
                        );

                    }

                }

            }
        );


        const queryString =
            searchParams.toString();


        if (queryString) {

            url +=
                `?${queryString}`;

        }

    }


    // --------------------------------------------------------
    // HEADERS
    // --------------------------------------------------------

    const hasFormDataBody =
        typeof FormData !== "undefined" &&
        fetchOptions.body instanceof FormData;

    const headers = {

        ...(
            hasFormDataBody
                ? {}
                : { "Content-Type": "application/json" }
        ),

        ...fetchOptions.headers,

    };


    // --------------------------------------------------------
    // ATTACH BEARER TOKEN
    // --------------------------------------------------------

    if (accessToken) {

        headers.Authorization =
            `Bearer ${accessToken}`;

    }


    // --------------------------------------------------------
    // API REQUEST
    // --------------------------------------------------------

    const response =
        await fetch(

            url,

            {

                ...fetchOptions,

                headers,

            }

        );


    // --------------------------------------------------------
    // ERROR HANDLING
    // --------------------------------------------------------

    if (!response.ok) {

        let message =
            "API request failed";


        try {

            const errorData =
                await response.json();


            if (
                typeof errorData?.detail ===
                "string"
            ) {

                message =
                    errorData.detail;

            }
            else if (
                typeof errorData?.message ===
                "string"
            ) {

                message =
                    errorData.message;

            }
            else if (
                errorData?.detail
            ) {

                message =
                    JSON.stringify(
                        errorData.detail
                    );

            }

        }
        catch {

            // Keep default message

        }


        const error =
            new Error(message);


        error.status =
            response.status;


        throw error;

    }


    // --------------------------------------------------------
    // EMPTY RESPONSE
    // --------------------------------------------------------

    if (
        response.status === 204
    ) {

        return null;

    }


    // --------------------------------------------------------
    // JSON RESPONSE
    // --------------------------------------------------------

    return response.json();

}


// ============================================================
// API CLIENT
// ============================================================

const api = {

    // ========================================================
    // GET
    // ========================================================

    get: (
        endpoint,
        options = {}
    ) =>

        request(

            endpoint,

            {

                ...options,

                method: "GET",

            }

        ),


    // ========================================================
    // POST
    // ========================================================

    post: (
        endpoint,
        data = {},
        options = {}
    ) =>

        request(

            endpoint,

            {

                ...options,

                method: "POST",

                body:
                    typeof FormData !== "undefined" &&
                    data instanceof FormData
                        ? data
                        : JSON.stringify(data),

            }

        ),


    // ========================================================
    // PUT
    // ========================================================

    put: (
        endpoint,
        data = {},
        options = {}
    ) =>

        request(

            endpoint,

            {

                ...options,

                method: "PUT",

                body:
                    JSON.stringify(
                        data
                    ),

            }

        ),


    // ========================================================
    // PATCH
    // ========================================================

    patch: (
        endpoint,
        data = {},
        options = {}
    ) =>

        request(

            endpoint,

            {

                ...options,

                method: "PATCH",

                body:
                    JSON.stringify(
                        data
                    ),

            }

        ),


    // ========================================================
    // DELETE
    // ========================================================

    delete: (
        endpoint,
        options = {}
    ) =>

        request(

            endpoint,

            {

                ...options,

                method: "DELETE",

            }

        ),

};


// ============================================================
// EXPORTS
// ============================================================

export {
    api,
};

export default api;