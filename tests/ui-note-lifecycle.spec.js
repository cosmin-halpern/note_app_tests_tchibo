import { test, expect } from '@playwright/test';
import 'dotenv/config';
import { LoginPage } from '../pages/LoginPage.js';
import { DashboardPage } from '../pages/DashboardPage.js';
import { NoteFormPage } from '../pages/NoteFormPage.js';

const EMAIL = process.env.TEST_USER_EMAIL;
const PASSWORD = process.env.TEST_USER_PASSWORD;

/**
 * Assignment 1
 */
test.describe('Note lifecycle - UI', () => {
    test('create, edit, save and delete a note end-to-end', async ({ page }) => {
        const loginPage = new LoginPage(page);
        const dashboardPage = new DashboardPage(page);
        const noteForm = new NoteFormPage(page);

        const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
        const noteTitle              = `Automated Note | ${timestamp}`;
        const initialDescription     = 'Initial description';
        const updatedDescription     = `[EDITED] Description updated`;
        const updatedCategory        = 'Personal';

        await test.step('Log into the Notes App via the UI login form', async () => {
            await loginPage.goto();
            await loginPage.login(EMAIL, PASSWORD);
            await expect(page).toHaveURL(/\/notes\/app/);
        });

        await test.step('Create a new note with dynamic test data', async () => {
            await dashboardPage.openAddNoteForm();
            await noteForm.fillNote({
                title: noteTitle,
                description: initialDescription,
                category: 'Work',
            });
            await noteForm.submit();

            await expect(dashboardPage.noteCardByTitle(noteTitle)).toBeVisible();
        });

        await test.step('Edit the note: change category and description, then save', async () => {
            await dashboardPage.editIconForNote(noteTitle).click();
            await noteForm.fillNote({
                description: updatedDescription,
                category: updatedCategory,
            });
            await noteForm.submit();

            const card = dashboardPage.noteCardByTitle(noteTitle);
            await expect(card).toContainText(updatedDescription);
            await expect(card).toBeVisible();
            await expect(noteForm.submitButton).toHaveCount(0);
        });

        await test.step('Delete the note from the dashboard', async () => {
            await dashboardPage.deleteIconForNote(noteTitle).click();
            await dashboardPage.confirmDeleteIfPrompted();
        });

        await test.step('Assert the note disappears from the UI layout', async () => {
            await expect(dashboardPage.noteCardByTitle(noteTitle)).toHaveCount(0);
        });
    });
});
