document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const projectList = document.getElementById('project-list');
    const addProjectBtn = document.getElementById('add-project-btn');
    const newProjectInput = document.getElementById('new-project-input');
    const currentProjectTitle = document.getElementById('current-project-title');
    const notesContainer = document.getElementById('notes-container');
    const addNoteBtn = document.getElementById('add-note-btn');
    const noteEditor = document.getElementById('note-editor');
    const boldBtn = document.getElementById('bold-btn');
    const italicBtn = document.getElementById('italic-btn');
    const underlineBtn = document.getElementById('underline-btn');
    const fontSizeSelect = document.getElementById('font-size-select');
    // NEW: Modal Elements
    const confirmationModal = document.getElementById('confirmation-modal');
    const cancelDeleteBtn = document.getElementById('cancel-delete-btn');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');
    const modalText = document.getElementById('modal-text');


    // --- App State ---
    let data = { 'General': [] };
    let activeProject = 'General';
    let projectToDelete = null; // NEW: To track which project to delete

    // --- Data Persistence ---
    function saveData() {
        localStorage.setItem('todoAppData', JSON.stringify(data));
    }

    function loadData() {
        const savedData = localStorage.getItem('todoAppData');
        if (savedData) data = JSON.parse(savedData);
    }

    // --- Rendering Functions ---
    function renderProjects() {
        projectList.innerHTML = '';
        Object.keys(data).forEach(project => {
            const li = document.createElement('li');
            const projectNameSpan = document.createElement('span');
            projectNameSpan.textContent = project;
            projectNameSpan.className = 'project-name-span';
            li.appendChild(projectNameSpan);

            if (project !== 'General') {
                const deleteProjectBtn = document.createElement('button');
                deleteProjectBtn.innerHTML = '&#128465;'; // CHANGED: Icon to trash can
                deleteProjectBtn.className = 'delete-project-btn';
                deleteProjectBtn.onclick = (e) => {
                    e.stopPropagation();
                    projectToDelete = project;
                    modalText.textContent = `Are you sure you want to delete the project "${project}"?`;
                    confirmationModal.classList.remove('hidden');
                };
                li.appendChild(deleteProjectBtn);
            }

            if (project === activeProject) li.classList.add('active');

            li.addEventListener('click', () => {
                if (li.querySelector('input')) return;
                activeProject = project;
                renderProjects();
                renderNotes();
            });

            li.addEventListener('dblclick', () => {
                if (project === 'General' || li.querySelector('input')) return;
                const oldName = project;
                projectNameSpan.style.display = 'none';
                if(li.querySelector('.delete-project-btn')) {
                    li.querySelector('.delete-project-btn').style.display = 'none';
                }
                const input = document.createElement('input');
                input.type = 'text';
                input.value = oldName;
                input.className = 'rename-input';
                input.onclick = (e) => e.stopPropagation();
                const saveBtn = document.createElement('button');
                saveBtn.textContent = '✓';
                saveBtn.className = 'save-btn';
                const cancelBtn = document.createElement('button');
                cancelBtn.textContent = '✗';
                cancelBtn.className = 'cancel-btn';
                const handleSave = () => {
                    const newName = input.value.trim();
                    if (newName && newName !== oldName && !data.hasOwnProperty(newName)) {
                        data[newName] = data[oldName];
                        delete data[oldName];
                        if (activeProject === oldName) activeProject = newName;
                        saveData();
                    } else if (data.hasOwnProperty(newName) && newName !== oldName) {
                        alert('A project with this name already exists.');
                        return;
                    }
                    renderProjects();
                    renderNotes();
                };
                saveBtn.onclick = (e) => { e.stopPropagation(); handleSave(); };
                cancelBtn.onclick = (e) => { e.stopPropagation(); renderProjects(); };
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') handleSave();
                    if (e.key === 'Escape') renderProjects();
                });
                li.insertBefore(input, li.firstChild);
                li.insertBefore(saveBtn, li.lastChild.nextSibling);
                li.insertBefore(cancelBtn, li.lastChild.nextSibling);
                input.focus();
                input.select();
            });
            projectList.appendChild(li);
        });
    }

    function renderNotes() {
        currentProjectTitle.textContent = activeProject;
        notesContainer.innerHTML = '';
        const notes = data[activeProject] || [];
        notes.forEach((note, index) => {
            const noteEl = document.createElement('div');
            noteEl.classList.add('note');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = note.completed;
            checkbox.addEventListener('change', () => toggleNoteCompletion(index));
            const content = document.createElement('div');
            content.classList.add('note-content');
            content.innerHTML = note.content;
            if (note.completed) content.classList.add('completed');
            const deleteBtn = document.createElement('button');
            deleteBtn.classList.add('delete-btn');
            deleteBtn.innerHTML = '&#128465;';
            deleteBtn.addEventListener('click', () => deleteNote(index));
            noteEl.appendChild(checkbox);
            noteEl.appendChild(content);
            noteEl.appendChild(deleteBtn);
            notesContainer.appendChild(noteEl);
        });
    }

    // --- Event Handlers ---
    addProjectBtn.addEventListener('click', () => {
        const projectName = newProjectInput.value.trim();
        if (projectName && !data.hasOwnProperty(projectName)) {
            data[projectName] = [];
            activeProject = projectName;
            newProjectInput.value = '';
            saveData();
            renderProjects();
            renderNotes();
        } else if (data.hasOwnProperty(projectName)) {
            alert('Project name already exists!');
        }
    });

    newProjectInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addProjectBtn.click();
    });

    addNoteBtn.addEventListener('click', () => {
        const noteContent = noteEditor.innerHTML.trim();
        if (noteContent) {
            data[activeProject].push({ content: noteContent, completed: false });
            noteEditor.innerHTML = '';
            saveData();
            renderNotes();
        }
    });
    
    // NEW: Modal button event handlers
    cancelDeleteBtn.addEventListener('click', () => {
        confirmationModal.classList.add('hidden');
        projectToDelete = null;
    });

    confirmDeleteBtn.addEventListener('click', () => {
        if (projectToDelete) {
            delete data[projectToDelete];
            if (activeProject === projectToDelete) {
                activeProject = 'General';
            }
            saveData();
            renderProjects();
            renderNotes();
            confirmationModal.classList.add('hidden');
            projectToDelete = null;
        }
    });


    // --- Note Actions ---
    function toggleNoteCompletion(index) {
        data[activeProject][index].completed = !data[activeProject][index].completed;
        saveData();
        renderNotes();
    }

    function deleteNote(index) {
        data[activeProject].splice(index, 1);
        saveData();
        renderNotes();
    }

    // --- Formatting Toolbar Logic ---
    boldBtn.addEventListener('click', () => document.execCommand('bold'));
    italicBtn.addEventListener('click', () => document.execCommand('italic'));
    underlineBtn.addEventListener('click', () => document.execCommand('underline'));
    fontSizeSelect.addEventListener('change', () => {
        document.execCommand('fontSize', false, fontSizeSelect.value);
    });

    // --- Initial Load ---
    loadData();
    renderProjects();
    renderNotes();
});