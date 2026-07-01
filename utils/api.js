import 'dotenv/config';

const API_BASE = `${process.env.BASE_URL || 'https://practice.expandtesting.com'}/notes/api`;


export async function apiLogin(request, email, password) {
    const response = await request.post(`${API_BASE}/users/login`, {
        data: { email, password },
    });

    if (!response.ok()) {
        const body = await response.text();
        throw new Error(`API login failed (${response.status()}): ${body}`);
    }

    const json = await response.json();
    return json.data;
}


export async function apiCreateNote(request, token, { title, description, category }) {
    const response = await request.post(`${API_BASE}/notes`, {
        headers: { 'x-auth-token': token },
        data: { title, description, category, completed: false },
    });

    if (!response.ok()) {
        const body = await response.text();
        throw new Error(`API note creation failed (${response.status()}): ${body}`);
    }

    return (await response.json()).data;
}


export async function apiDeleteNote(request, token, noteId) {
    await request.delete(`${API_BASE}/notes/${noteId}`, {
        headers: { 'x-auth-token': token },
    });
}


export async function injectSession(page, { token, ...userData }) {
    await page.addInitScript(
        ([authToken, user]) => {
            window.localStorage.setItem('token', authToken);
            window.localStorage.setItem('user', JSON.stringify(user));
        },
        [token, userData]
    );
}
