export class DashboardPage {
    constructor(page) {
        this.page = page;

        this.addNoteButton = page.getByTestId('add-new-note');
        this.notesList     = page.getByTestId('notes-list');
    }

    async goto() {
        await this.page.goto('/notes/app');
    }

    async openAddNoteForm() {
        await this.addNoteButton.click();
    }

    categoryTab(category) {
        return this.page.getByTestId(`category-${category.toLowerCase()}`);
    }

    async filterByCategory(category) {
        await this.categoryTab(category).click();
    }

    noteCardByTitle(title) {
        return this.notesList
            .locator('[data-testid="note-card"]')
            .filter({ has: this.page.getByTestId('note-card-title').filter({ hasText: title }) });
    }

    editIconForNote(title) {
        return this.noteCardByTitle(title).getByTestId('note-edit');
    }

    deleteIconForNote(title) {
        return this.noteCardByTitle(title).getByTestId('note-delete');
    }

    async confirmDeleteIfPrompted() {
        const confirmButton = this.page.getByTestId('note-delete-confirm');
        await confirmButton.waitFor({ state: 'visible', timeout: 5000 });
        await confirmButton.click();
    }
}