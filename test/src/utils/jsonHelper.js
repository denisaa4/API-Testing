import { readFileSync, writeFileSync } from 'fs';

function updateJsonProperty(filePath, property, newValue) {
    try {
        const fileContent = readFileSync(filePath, 'utf8');
        const jsonData = JSON.parse(fileContent);

        // Split path using dot and bracket notation
        const pathParts = property.split(/\.|\[|\]/).filter(part => part !== '');

        let current = jsonData;

        // Traverse to the parent of the final property
        for (let i = 0; i < pathParts.length - 1; i++) {
            const key = pathParts[i];
            const actualKey = /^\d+$/.test(key) ? parseInt(key, 10) : key;

            if (current[actualKey] === undefined) {
                console.error(`Path "${property}" not found in JSON.`);
                return;
            }

            current = current[actualKey];
        }

        // Final key to set
        const finalKey = pathParts[pathParts.length - 1];
        const actualFinalKey = /^\d+$/.test(finalKey) ? parseInt(finalKey, 10) : finalKey;

        // Check if final property exists
        if (
            (Array.isArray(current) && actualFinalKey < current.length) ||
            (!Array.isArray(current) && current.hasOwnProperty(actualFinalKey))
        ) {
            current[actualFinalKey] = newValue;
            writeFileSync(filePath, JSON.stringify(jsonData, null, 4), 'utf8');
            console.log(`Property "${property}" updated successfully.`);
        } else {
            console.error(`Property "${property}" not found in the JSON.`);
        }

    } catch (error) {
        console.error(`Error updating property: ${error.message}`);
    }
}

/**
 * Updates an object property immutably (without mutating the original object)
 * @param {Object|Array} jsonData - The JSON object/array to update
 * @param {string} property - The property path (e.g., "user.name" or "items[0].id")
 * @param {*} newValue - The new value to set
 * @returns {Object|Array} A new object/array with the updated property
 */
function updateObjectPropertyImmutable(jsonData, property, newValue) {
    try {
        // Split path using dot and bracket notation
        const pathParts = property.split(/\.|\[|\]/).filter(part => part !== '');

        if (pathParts.length === 0) {
            throw new Error('Property path cannot be empty');
        }

        /**
         * Recursively updates the object/array at the given path index
         * @param {*} current - Current value at this level
         * @param {number} pathIndex - Current position in the path array
         * @returns {*} Updated value (or newValue if at the end of the path)
         */
        function updateAtPath(current, pathIndex) {
            // Base case: reached the end of the path
            if (pathIndex === pathParts.length) {
                return newValue;
            }

            const key = pathParts[pathIndex];
            const actualKey = /^\d+$/.test(key) ? parseInt(key, 10) : key;

            // Handle arrays immutably using map
            if (Array.isArray(current)) {
                if (actualKey >= current.length || actualKey < 0) {
                    throw new Error(`Array index ${actualKey} out of bounds for path "${property}"`);
                }
                return current.map((item, index) =>
                    index === actualKey
                        ? updateAtPath(item, pathIndex + 1)
                        : item
                );
            }
            // Handle objects immutably using spread
            else if (typeof current === 'object' && current !== null) {
                if (!(actualKey in current) && pathIndex < pathParts.length - 1) {
                    throw new Error(`Property "${actualKey}" not found in path "${property}"`);
                }
                return {
                    ...current,
                    [actualKey]: updateAtPath(current[actualKey], pathIndex + 1)
                };
            }
            else {
                throw new Error(`Cannot traverse path "${property}" - expected object or array at "${key}"`);
            }
        }

        return updateAtPath(jsonData, 0);

    } catch (error) {
        console.error(`Error updating property immutably: ${error.message}`);
        throw error;
    }
}

/**
 * Reads a JSON file and updates a property immutably (without file I/O or mutation)
 * @param {string} filePath - Path to the JSON file
 * @param {string} property - The property path (e.g., "user.name" or "items[0].id")
 * @param {*} newValue - The new value to set
 * @returns {Object} A new JSON object with the updated property
 */
function updateJsonPropertyImmutable(filePath, property, newValue) {
    try {
        const fileContent = readFileSync(filePath, 'utf8');
        const jsonData = JSON.parse(fileContent);
        return updateObjectPropertyImmutable(jsonData, property, newValue);
    } catch (error) {
        console.error(`Error updating property immutably: ${error.message}`);
        throw error;
    }
}

export default { updateJsonProperty, updateJsonPropertyImmutable, updateObjectPropertyImmutable };