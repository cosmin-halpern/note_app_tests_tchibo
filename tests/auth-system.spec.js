import { test, expect } from '@playwright/test';
import 'dotenv/config';
import { DashboardPage } from '../pages/DashboardPage.js';
import { apiLogin, apiCreateNote, apiDeleteNote, injectSession } from '../utils/api.js';

const EMAIL = process.env.TEST_USER_EMAIL;
const PASSWORD = process.env.TEST_USER_PASSWORD;

const SEED_NOTES = [
    { title: 'Work note - seeded', description: 'Seeded via API', category: 'Work' },
    { title: 'Home note - seeded', description: 'Seeded via API', category: 'Home' },
    { title: 'Personal note - seeded', description: 'Seeded via API', category: 'Personal' },
];

/**
 * Assignment 2
 */
test.describe('Note lifecycle - Auth & System', () => {
    let token;
    let createdNoteIds = [];

    test.beforeEach(async ({ page, request }) => {
        const session = await apiLogin(request, EMAIL, PASSWORD);
        token = session.token;
        await injectSession(page, session);

        for (const note of SEED_NOTES) {
            const created = await apiCreateNote(request, token, note);
            createdNoteIds.push(created.id);
        }
    });

    test.afterEach(async ({ request }) => {
        for (const id of createdNoteIds) {
            await apiDeleteNote(request, token, id).catch(() => {});
        }
        createdNoteIds = [];
    });

    test('UI filter validation - each category tab isolates its matching note', async ({ page }) => {
        const dashboardPage = new DashboardPage(page);
        await dashboardPage.goto();
        await expect(page).not.toHaveURL(/\/login/);
        for (const note of SEED_NOTES) {
            await expect(dashboardPage.noteCardByTitle(note.title)).toBeVisible();
        }

        for (const note of SEED_NOTES) {
            await test.step(`Filter by "${note.category}" shows only the matching note`, async () => {
                await dashboardPage.filterByCategory(note.category);

                await expect(dashboardPage.noteCardByTitle(note.title)).toBeVisible();

                const otherNotes = SEED_NOTES.filter((n) => n.category !== note.category);
                for (const other of otherNotes) {
                    await expect(dashboardPage.noteCardByTitle(other.title)).toHaveCount(0);
                }
            });
        }
    });
});
