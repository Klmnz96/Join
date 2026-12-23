const BASE_URL =
  "https://join-534e0-default-rtdb.europe-west1.firebasedatabase.app/";

/**
 * Sends a request to Firebase. Throws an error if Firebase rejects it.
 * @param {string} path - Path in the database, e.g. "tasks".
 * @param {RequestInit} [options] - Options for fetch, e.g. the method.
 * @returns {Promise<any>} The answer from the database.
 */
async function sendRequest(path, options) {
  let response = await fetch(BASE_URL + path + ".json", options);
  if (!response.ok) throw new Error("Firebase error " + response.status);
  return await response.json();
}

/**
 * Loads data from the Firebase Realtime Database.
 * @param {string} path - Path in the database, e.g. "tasks" or "contacts".
 * @returns {Promise<Object|null>} The data as object, or null if the path is empty.
 */

async function loadData(path = "") {
  return await sendRequest(path);
}

/**
 * Saves a new entry in the database. Firebase creates a unique id.
 * @param {string} path - Path in the database, e.g. "tasks".
 * @param {Object} data - The data to save.
 * @returns {Promise<Object>} Object with the new id, e.g. { name: "-Nx3kAbC12"}
 */

async function postData(path, data) {
  return await sendRequest(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

/**
 * Saves data at an exact path and overwrites what was there before.
 * Used to update an existing entry, e.g. "tasks/-Nx3kAbC12".
 * @param {string} path - Exact path in the database, including the id.
 * @param {Object} data - The complete new data for this entry.
 * @returns {Promise<Object>} The saved data.
 */
async function putData(path, data) {
  return await sendRequest(path, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

/**
 * Deletes the entry at the given path.
 * @param {string} path - Exact path in the database, e.g. "contacts/-Nx3kAbC12".
 * @returns {Promise<null>} Firebase returns null after deleting.
 */
async function deleteData(path) {
  return await sendRequest(path, {
    method: "DELETE",
  });
}
