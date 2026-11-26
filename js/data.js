
/*
 * IT SUPPORT DESK
 * Data Service
 *
 * Responsible for:
 * - Communicating with the Express API
 * - Reading records
 * - Creating records
 * - Updating records
 * - Deleting records
 */

import { API_BASE_URL } from "./config.js";

/*
 * CENTRAL API REQUEST FUNCTION
 *
 * Sends HTTP requests to the backend
 * and handles API errors.
 */

async function apiRequest(endpoint, options = {}) {

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers: {
                "Content-Type": "application/json",
                ...options.headers
            }
        }
    );

    const result = await response.json();

    if (!response.ok) {

        const error = new Error(
            result.message || "An API request failed."
        );

        error.status = response.status;

        throw error;
    }

    return result;
}

/*
 * RECORD SERVICE
 */

export const recordService = {

    /*
     * LIST
     * Retrieves all support records.
     */

    async list() {

        const records = await apiRequest("/api/records");

        if (!Array.isArray(records)) {
            throw new Error("The API did not return a valid records array.");
        }

        return records;
    },

    /*
     * GET
     * Retrieves one record using its ID.
     */

    async get(id) {

        try {

            return await apiRequest(
                `/api/records/${Number(id)}`
            );

        } catch (error) {

            if (error.status === 404) {
                return null;
            }

            throw error;
        }
    },

    /*
     * CREATE
     * Sends a new record to the backend.
     * The database generates the ID.
     */

    async create(recordData) {

        return await apiRequest(
            "/api/records",
            {
                method: "POST",
                body: JSON.stringify({
                    title: recordData.title,
                    category: recordData.category,
                    description: recordData.description,
                    status: recordData.status
                })
            }
        );
    },

    /*
     * UPDATE
     * Updates an existing record.
     */

    async update(id, updatedData) {

        return await apiRequest(
            `/api/records/${Number(id)}`,
            {
                method: "PUT",
                body: JSON.stringify({
                    title: updatedData.title,
                    category: updatedData.category,
                    description: updatedData.description,
                    status: updatedData.status
                })
            }
        );
    },

    /*
     * REMOVE
     * Deletes a record from the database.
     */

    async remove(id) {

        await apiRequest(
            `/api/records/${Number(id)}`,
            {
                method: "DELETE"
            }
        );

        return true;
    }

};
