export class NoteFormPage {

    constructor(page) {
        this.titleInput        = page.getByTestId('note-title');
        this.descriptionInput  = page.getByTestId('note-description');
        this.categorySelect    = page.getByTestId('note-category');
        this.submitButton      = page.getByTestId('note-submit');
    }

    async fillNote({ title, description, category }) {
        if (title !== undefined)       await this.titleInput.fill(title);
        if (description !== undefined) await this.descriptionInput.fill(description);
        if (category !== undefined)    await this.categorySelect.selectOption(category);
    }

    async submit() {
        await this.submitButton.click();
    }
}