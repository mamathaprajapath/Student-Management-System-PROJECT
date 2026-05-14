document.addEventListener('DOMContentLoaded', () => {
    const tableContainer = document.getElementById('table-container');
    const loader = document.getElementById('loader');
    const sectionTitle = document.getElementById('section-title');
    const navItems = document.querySelectorAll('nav li');
    const modal = document.getElementById('modal');
    const addBtn = document.getElementById('add-btn');
    const closeBtn = document.querySelector('.close');
    const studentForm = document.getElementById('student-form');
    const deptSelect = document.getElementById('dept_id');

    let currentSection = 'students';

    // Navigation
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            currentSection = item.dataset.section;
            sectionTitle.textContent = `${currentSection.charAt(0).toUpperCase() + currentSection.slice(1)} Dashboard`;
            if (currentSection === 'marks') sectionTitle.textContent = 'High Achievers (>90)';
            loadData(currentSection);
        });
    });

    // Load Data from API
    async function loadData(section) {
        tableContainer.style.display = 'none';
        loader.style.display = 'flex';

        try {
            const response = await fetch(`http://localhost:3000/api/${section}`);
            const data = await response.json();
            renderTable(section, data);
        } catch (error) {
            console.error('Error loading data:', error);
            tableContainer.innerHTML = `<p class="error">Failed to load data. Please check if the server is running.</p>`;
        } finally {
            loader.style.display = 'none';
            tableContainer.style.display = 'block';
        }
    }

    function renderTable(section, data) {
        if (!data || data.length === 0) {
            tableContainer.innerHTML = `<div class="empty-state">No records found for ${section}.</div>`;
            return;
        }

        let html = `<table><thead><tr>`;
        const keys = Object.keys(data[0]);
        
        keys.forEach(key => {
            html += `<th>${key.replace('_', ' ')}</th>`;
        });
        html += `</tr></thead><tbody>`;

        data.forEach(row => {
            html += `<tr>`;
            keys.forEach(key => {
                let val = row[key];
                if (key === 'status') {
                    const statusClass = val === 'Present' ? 'status-present' : 'status-absent';
                    html += `<td><span class="status-pill ${statusClass}">${val}</span></td>`;
                } else {
                    html += `<td>${val}</td>`;
                }
            });
            html += `</tr>`;
        });

        html += `</tbody></table>`;
        tableContainer.innerHTML = html;
    }

    // Modal Logic
    addBtn.onclick = () => {
        modal.style.display = 'block';
        loadDepartments();
    };

    closeBtn.onclick = () => modal.style.display = 'none';
    window.onclick = (event) => {
        if (event.target == modal) modal.style.display = 'none';
    };

    async function loadDepartments() {
        try {
            const response = await fetch('http://localhost:3000/api/departments');
            const depts = await response.json();
            deptSelect.innerHTML = depts.map(d => `<option value="${d.dept_id}">${d.dept_name}</option>`).join('');
        } catch (err) {
            console.error('Error loading depts:', err);
        }
    }

    studentForm.onsubmit = async (e) => {
        e.preventDefault();
        const formData = {
            student_id: document.getElementById('student_id').value,
            student_name: document.getElementById('student_name').value,
            age: document.getElementById('age').value,
            gender: document.getElementById('gender').value,
            dept_id: document.getElementById('dept_id').value
        };

        try {
            const response = await fetch('http://localhost:3000/api/students', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                modal.style.display = 'none';
                studentForm.reset();
                if (currentSection === 'students') loadData('students');
            } else {
                alert('Error saving student. ID might already exist.');
            }
        } catch (err) {
            console.error('Error submitting form:', err);
        }
    };

    // Initial Load
    loadData('students');
});
