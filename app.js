class JSONVisualizer {
    constructor() {
        this.currentData = [];
        this.filteredData = [];
        this.currentMode = null;
        this.currentPage = 1;
        this.itemsPerPage = 20;
        this.currentView = 'table';
        this.activeFilters = {};
        this.searchTerm = '';
        
        // Initialize immediately if DOM is ready, otherwise wait
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            // Use setTimeout to ensure all elements are rendered
            setTimeout(() => this.init(), 10);
        }
    }

    init() {
        try {
            this.initializeElements();
            this.initializeEventListeners();
            this.initializeTheme();
            this.showToast('Application ready', 'success');
        } catch (error) {
            console.error('Initialization error:', error);
            this.showToast('Application loaded with warnings', 'warning');
        }
    }

    initializeElements() {
        // Upload elements
        this.uploadArea = document.getElementById('dropZone');
        this.fileInput = document.getElementById('fileInput');
        this.uploadSection = document.getElementById('uploadSection');
        this.chooseFileBtn = document.getElementById('chooseFileBtn');
        this.loadSampleBtn = document.getElementById('loadSampleBtn');
        this.uploadStatus = document.getElementById('uploadStatus');
        
        // Main sections
        this.dataSection = document.getElementById('dataSection');
        this.modeIndicator = document.getElementById('modeIndicator');
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.loadingMessage = document.getElementById('loadingMessage');
        
        // Controls
        this.searchInput = document.getElementById('searchInput');
        this.clearSearchBtn = document.getElementById('clearSearchBtn');
        this.viewToggle = document.getElementById('viewToggle');
        this.newFileBtn = document.getElementById('newFileBtn');
        this.exportBtn = document.getElementById('exportBtn');
        this.sampleDataBtn = document.getElementById('sampleDataBtn');
        this.itemsPerPageSelect = document.getElementById('itemsPerPageSelect');
        
        // Display areas
        this.filtersContainer = document.getElementById('filtersContainer');
        this.statsContainer = document.getElementById('statsContainer');
        this.dataDisplay = document.getElementById('dataDisplay');
        this.paginationContainer = document.getElementById('paginationContainer');
        
        // Modals
        this.errorModal = document.getElementById('errorModal');
        this.errorMessage = document.getElementById('errorMessage');
        this.studentDetailModal = document.getElementById('studentDetailModal');
        
        // Theme
        this.themeToggle = document.getElementById('themeToggle');
        this.themeIcon = document.getElementById('themeIcon');
        
        // Toast container
        this.toastContainer = document.getElementById('toastContainer');
    }

    initializeEventListeners() {
        // FIXED: File upload - Direct event binding without complex logic
        if (this.fileInput) {
            this.fileInput.addEventListener('change', (e) => {
                if (e.target.files && e.target.files.length > 0) {
                    this.processFile(e.target.files[0]);
                }
            });
        }

        // FIXED: Upload area click - Simple approach
        if (this.uploadArea) {
            this.uploadArea.addEventListener('click', () => {
                if (this.fileInput) {
                    this.fileInput.click();
                }
            });
        }
        
        // FIXED: Choose file button
        if (this.chooseFileBtn) {
            this.chooseFileBtn.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.fileInput) {
                    this.fileInput.click();
                }
            });
        }
        
        // FIXED: Sample data loading
        if (this.loadSampleBtn) {
            this.loadSampleBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadSampleData();
            });
        }
        
        // Sample data button in header
        if (this.sampleDataBtn) {
            this.sampleDataBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadSampleData();
            });
        }
        
        // Drag and drop
        if (this.uploadArea) {
            this.uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
            this.uploadArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
            this.uploadArea.addEventListener('drop', this.handleDrop.bind(this));
        }
        
        // Controls
        if (this.searchInput) {
            this.searchInput.addEventListener('input', this.debounce(this.handleSearch.bind(this), 300));
        }
        
        if (this.clearSearchBtn) {
            this.clearSearchBtn.addEventListener('click', this.clearSearch.bind(this));
        }
        
        if (this.viewToggle) {
            this.viewToggle.addEventListener('change', this.handleViewToggle.bind(this));
        }
        
        if (this.newFileBtn) {
            this.newFileBtn.addEventListener('click', this.resetToUpload.bind(this));
        }
        
        if (this.exportBtn) {
            this.exportBtn.addEventListener('click', this.exportToCSV.bind(this));
        }
        
        if (this.itemsPerPageSelect) {
            this.itemsPerPageSelect.addEventListener('change', this.handleItemsPerPageChange.bind(this));
        }
        
        // FIXED: Theme toggle
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleTheme();
            });
        }
        
        // Modals
        const closeError = document.getElementById('closeError');
        if (closeError) {
            closeError.addEventListener('click', this.hideError.bind(this));
        }
        
        const errorOkBtn = document.getElementById('errorOkBtn');
        if (errorOkBtn) {
            errorOkBtn.addEventListener('click', this.hideError.bind(this));
        }
        
        const closeStudentModal = document.getElementById('closeStudentModal');
        if (closeStudentModal) {
            closeStudentModal.addEventListener('click', this.hideStudentModal.bind(this));
        }
        
        const closeStudentModalBtn = document.getElementById('closeStudentModalBtn');
        if (closeStudentModalBtn) {
            closeStudentModalBtn.addEventListener('click', this.hideStudentModal.bind(this));
        }
        
        const exportStudentBtn = document.getElementById('exportStudentBtn');
        if (exportStudentBtn) {
            exportStudentBtn.addEventListener('click', this.exportCurrentStudent.bind(this));
        }
        
        // Pagination
        const prevBtn = document.getElementById('prevBtn');
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.changePage(-1));
        }
        
        const nextBtn = document.getElementById('nextBtn');
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.changePage(1));
        }
        
        // ESC key to close modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideStudentModal();
                this.hideError();
            }
        });
        
        // Click outside modal to close
        if (this.studentDetailModal) {
            this.studentDetailModal.addEventListener('click', (e) => {
                if (e.target === this.studentDetailModal) {
                    this.hideStudentModal();
                }
            });
        }
        
        if (this.errorModal) {
            this.errorModal.addEventListener('click', (e) => {
                if (e.target === this.errorModal) {
                    this.hideError();
                }
            });
        }
    }

    // Debounce function for search
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    initializeTheme() {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const theme = prefersDark ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-color-scheme', theme);
        if (this.themeIcon) {
            this.themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-color-scheme') || 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-color-scheme', newTheme);
        
        if (this.themeIcon) {
            this.themeIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        }
        
        this.showToast(`Switched to ${newTheme} theme`, 'info');
    }

    // Toast notification system
    showToast(message, type = 'info', duration = 3000) {
        if (!this.toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        
        this.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, duration);
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        if (this.uploadArea) {
            this.uploadArea.classList.add('drag-over');
        }
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        if (this.uploadArea && !this.uploadArea.contains(e.relatedTarget)) {
            this.uploadArea.classList.remove('drag-over');
        }
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        if (this.uploadArea) {
            this.uploadArea.classList.remove('drag-over');
        }
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    async processFile(file) {
        if (!file.type.includes('json') && !file.name.endsWith('.json')) {
            this.showError('Please select a valid JSON file.');
            this.showToast('Invalid file type. Please select a JSON file.', 'error');
            return;
        }

        this.showLoading('Processing your file...');
        this.showUploadStatus('Processing file...', 'info');
        
        try {
            const text = await file.text();
            const data = JSON.parse(text);
            
            if (!Array.isArray(data) || data.length === 0) {
                throw new Error('JSON file must contain an array of objects');
            }

            const mode = this.detectFileType(data);
            if (!mode) {
                throw new Error('Unable to detect file type. Please ensure your JSON matches one of the supported formats.');
            }

            this.currentData = data;
            this.currentMode = mode;
            this.filteredData = [...data];
            this.currentPage = 1;
            this.activeFilters = {};
            this.searchTerm = '';
            
            this.showDataSection();
            this.renderData();
            
            this.showUploadStatus(`Successfully loaded ${data.length} records as ${mode}`, 'success');
            this.showToast(`Loaded ${data.length} ${mode} records`, 'success');
            
        } catch (error) {
            const errorMsg = `Error processing file: ${error.message}`;
            this.showError(errorMsg);
            this.showUploadStatus(errorMsg, 'error');
            this.showToast('Failed to process file', 'error');
        } finally {
            this.hideLoading();
        }
    }

    showUploadStatus(message, type) {
        if (!this.uploadStatus) return;
        
        const statusMessage = this.uploadStatus.querySelector('.status-message');
        if (statusMessage) {
            statusMessage.textContent = message;
        }
        
        this.uploadStatus.className = `upload-status ${type}`;
        this.uploadStatus.classList.remove('hidden');
        
        if (type === 'success') {
            setTimeout(() => {
                this.uploadStatus.classList.add('hidden');
            }, 3000);
        }
    }

    detectFileType(data) {
        const sample = data[0];
        
        // Check for logs structure
        if (sample.student && sample.action && sample.timestamp && sample.userRole) {
            return 'logs';
        }
        
        // Check for courses structure
        if (sample.name && sample.code && sample.credits && sample.professor) {
            return 'courses';
        }
        
        // Check for professors structure
        if (sample.emailId && sample.name && !sample.rollNo && !sample.program) {
            return 'professors';
        }
        
        // Check for students structure
        if (sample.rollNo && sample.program && sample.department) {
            return 'students';
        }
        
        return null;
    }

    showDataSection() {
        if (this.uploadSection) this.uploadSection.classList.add('hidden');
        if (this.dataSection) this.dataSection.classList.remove('hidden');
        if (this.modeIndicator) this.modeIndicator.classList.remove('hidden');
        
        // Update mode indicator
        const modeNames = {
            logs: 'Logs Viewer',
            courses: 'Course Catalog',
            professors: 'Professor Directory',
            students: 'Student Database'
        };
        
        const currentModeEl = document.getElementById('currentMode');
        const dataCountEl = document.getElementById('dataCount');
        
        if (currentModeEl) currentModeEl.textContent = modeNames[this.currentMode];
        if (dataCountEl) dataCountEl.textContent = `${this.currentData.length} records`;
    }

    resetToUpload() {
        if (this.uploadSection) this.uploadSection.classList.remove('hidden');
        if (this.dataSection) this.dataSection.classList.add('hidden');
        if (this.modeIndicator) this.modeIndicator.classList.add('hidden');
        if (this.fileInput) this.fileInput.value = '';
        
        this.currentData = [];
        this.filteredData = [];
        this.currentMode = null;
        this.activeFilters = {};
        this.searchTerm = '';
        
        if (this.searchInput) this.searchInput.value = '';
        if (this.uploadStatus) this.uploadStatus.classList.add('hidden');
        
        this.showToast('Ready for new file upload', 'info');
    }

    renderData() {
        this.renderFilters();
        this.renderStats();
        this.renderTable();
        this.renderPagination();
    }

    renderFilters() {
        if (!this.filtersContainer) return;
        
        const filters = this.getFiltersForMode();
        if (filters.length === 0) {
            this.filtersContainer.innerHTML = '';
            return;
        }

        this.filtersContainer.innerHTML = filters.map(filter => `
            <div class="filter-group">
                <label class="filter-label">${filter.label}</label>
                <select class="form-control filter-select" data-field="${filter.field}">
                    <option value="">All ${filter.label}</option>
                    ${filter.options.map(option => `<option value="${option}" ${this.activeFilters[filter.field] === option ? 'selected' : ''}>${option}</option>`).join('')}
                </select>
            </div>
        `).join('') + `
            <div class="filters-actions">
                <button id="clearFiltersBtn" class="btn btn--outline btn--sm">Clear Filters</button>
            </div>
        `;

        // Add event listeners to filters
        document.querySelectorAll('.filter-select').forEach(select => {
            select.addEventListener('change', this.applyFilters.bind(this));
        });

        const clearFiltersBtn = document.getElementById('clearFiltersBtn');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', this.clearFilters.bind(this));
        }
    }

    clearFilters() {
        this.activeFilters = {};
        document.querySelectorAll('.filter-select').forEach(select => {
            select.value = '';
        });
        this.applyFilters();
        this.showToast('Filters cleared', 'info');
    }

    clearSearch() {
        if (this.searchInput) this.searchInput.value = '';
        this.searchTerm = '';
        if (this.clearSearchBtn) this.clearSearchBtn.classList.add('hidden');
        this.applyFilters();
        this.showToast('Search cleared', 'info');
    }

    getFiltersForMode() {
        const departments = ['CSE', 'ECE', 'MATHS', 'HCD', 'SSH', 'CB'];
        const programs = ['PhD', 'M.Tech 1st Year', 'M.Tech 2nd Year', 'B.Tech 4th Year'];
        
        switch (this.currentMode) {
            case 'logs':
                return [
                    { field: 'action', label: 'Action', options: ['Allocated', 'Deallocated'] },
                    { field: 'userRole', label: 'User Role', options: ['professor', 'admin', 'jm'] },
                    { field: 'student.department.department', label: 'Department', options: departments }
                ];
            case 'courses':
                return [
                    { field: 'department', label: 'Department', options: departments },
                    { field: 'credits', label: 'Credits', options: [...new Set(this.currentData.map(item => item.credits))].sort() }
                ];
            case 'professors':
                return [];
            case 'students':
                return [
                    { field: 'program', label: 'Program', options: programs },
                    { field: 'department', label: 'Department', options: departments },
                    { field: 'allocationStatus', label: 'Allocation Status', options: ['0', '1'] },
                    { field: 'taType', label: 'TA Type', options: ['Credit', 'Paid'] }
                ];
            default:
                return [];
        }
    }

    applyFilters() {
        // Collect filter values
        this.activeFilters = {};
        document.querySelectorAll('.filter-select').forEach(select => {
            if (select.value) {
                this.activeFilters[select.dataset.field] = select.value;
            }
        });

        // Start with all data
        this.filteredData = this.currentData.filter(item => {
            // Apply filters
            const passesFilters = Object.entries(this.activeFilters).every(([field, value]) => {
                const fieldValue = this.getNestedValue(item, field);
                return fieldValue?.toString() === value;
            });

            // Apply search
            const passesSearch = !this.searchTerm || this.searchInObject(item, this.searchTerm);

            return passesFilters && passesSearch;
        });

        this.currentPage = 1;
        this.renderTable();
        this.renderPagination();
        this.renderStats();
    }

    handleSearch() {
        if (!this.searchInput) return;
        
        this.searchTerm = this.searchInput.value.trim().toLowerCase();
        
        if (this.searchTerm && this.clearSearchBtn) {
            this.clearSearchBtn.classList.remove('hidden');
        } else if (this.clearSearchBtn) {
            this.clearSearchBtn.classList.add('hidden');
        }
        
        this.applyFilters();
    }

    searchInObject(obj, searchTerm) {
        const searchableFields = this.getSearchableText(obj);
        return searchableFields.some(text => 
            text.toLowerCase().includes(searchTerm)
        );
    }

    getSearchableText(obj) {
        const texts = [];
        
        const extractText = (value) => {
            if (value === null || value === undefined) return;
            
            if (typeof value === 'string' || typeof value === 'number') {
                texts.push(value.toString());
            } else if (Array.isArray(value)) {
                value.forEach(item => extractText(item));
            } else if (typeof value === 'object') {
                Object.values(value).forEach(val => extractText(val));
            }
        };
        
        extractText(obj);
        return texts;
    }

    getNestedValue(obj, path) {
        return path.split('.').reduce((current, key) => current?.[key], obj);
    }

    renderStats() {
        if (!this.statsContainer) return;
        
        const stats = this.getStatsForMode();
        this.statsContainer.innerHTML = stats.map(stat => `
            <div class="stat-card">
                <div class="stat-value">${stat.value}</div>
                <div class="stat-label">${stat.label}</div>
                ${stat.progress !== undefined ? `
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${stat.progress}%"></div>
                    </div>
                ` : ''}
            </div>
        `).join('');
    }

    getStatsForMode() {
        switch (this.currentMode) {
            case 'logs':
                const allocated = this.filteredData.filter(item => item.action === 'Allocated').length;
                const deallocated = this.filteredData.filter(item => item.action === 'Deallocated').length;
                return [
                    { label: 'Total Actions', value: this.filteredData.length },
                    { label: 'Allocations', value: allocated },
                    { label: 'Deallocations', value: deallocated },
                    { label: 'Unique Students', value: new Set(this.filteredData.map(item => item.student?._id)).size }
                ];
            case 'courses':
                const totalStudents = this.filteredData.reduce((sum, course) => sum + (course.totalStudents || 0), 0);
                const totalRequired = this.filteredData.reduce((sum, course) => sum + (course.taRequired || 0), 0);
                const totalAllocated = this.filteredData.reduce((sum, course) => sum + (course.taAllocated?.length || 0), 0);
                return [
                    { label: 'Total Courses', value: this.filteredData.length },
                    { label: 'Total Students', value: totalStudents },
                    { label: 'TA Required', value: totalRequired },
                    { label: 'TA Allocated', value: totalAllocated, progress: totalRequired > 0 ? (totalAllocated / totalRequired) * 100 : 0 }
                ];
            case 'professors':
                return [
                    { label: 'Total Professors', value: this.filteredData.length }
                ];
            case 'students':
                const allocatedStudents = this.filteredData.filter(item => item.allocationStatus === 1).length;
                const phdStudents = this.filteredData.filter(item => item.program === 'PhD').length;
                const studentsWithCGPA = this.filteredData.filter(s => s.cgpa && !isNaN(s.cgpa));
                const avgCGPA = studentsWithCGPA.length > 0 ? 
                    studentsWithCGPA.reduce((sum, s) => sum + parseFloat(s.cgpa), 0) / studentsWithCGPA.length : 0;
                return [
                    { label: 'Total Students', value: this.filteredData.length },
                    { label: 'Allocated Students', value: allocatedStudents },
                    { label: 'PhD Students', value: phdStudents },
                    { label: 'Average CGPA', value: avgCGPA ? avgCGPA.toFixed(2) : 'N/A' }
                ];
            default:
                return [];
        }
    }

    handleItemsPerPageChange() {
        if (!this.itemsPerPageSelect) return;
        
        this.itemsPerPage = parseInt(this.itemsPerPageSelect.value);
        this.currentPage = 1;
        this.renderTable();
        this.renderPagination();
    }

    renderTable() {
        if (!this.dataDisplay) return;
        
        if (this.currentView === 'cards') {
            this.renderCards();
            return;
        }

        const columns = this.getColumnsForMode();
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageData = this.filteredData.slice(startIndex, endIndex);

        if (pageData.length === 0) {
            this.dataDisplay.innerHTML = `
                <div class="empty-state">
                    <h3>No data found</h3>
                    <p>Try adjusting your filters or search terms.</p>
                </div>
            `;
            return;
        }

        this.dataDisplay.innerHTML = `
            <div class="scroll-horizontal">
                <table class="data-table">
                    <thead>
                        <tr>
                            ${columns.map(col => `<th>${col.label}</th>`).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${pageData.map((item, index) => `
                            <tr ${this.getStudentClickHandler(item, index)}>
                                ${columns.map(col => `<td>${this.formatCellValue(item, col)}</td>`).join('')}
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        this.addStudentClickListeners();
    }

    renderCards() {
        if (!this.dataDisplay) return;
        
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const pageData = this.filteredData.slice(startIndex, endIndex);

        if (pageData.length === 0) {
            this.dataDisplay.innerHTML = `
                <div class="empty-state">
                    <h3>No data found</h3>
                    <p>Try adjusting your filters or search terms.</p>
                </div>
            `;
            return;
        }

        this.dataDisplay.innerHTML = `
            <div class="cards-grid">
                ${pageData.map((item, index) => this.renderCard(item, index)).join('')}
            </div>
        `;

        this.addStudentClickListeners();
    }

    getStudentClickHandler(item, index) {
        const student = this.extractStudentFromItem(item);
        if (student) {
            return `class="student-clickable" data-student-index="${index}" title="Click to view details"`;
        }
        return '';
    }

    extractStudentFromItem(item) {
        if (this.currentMode === 'logs' && item.student) {
            return item.student;
        }
        if (this.currentMode === 'students') {
            return item;
        }
        return null;
    }

    addStudentClickListeners() {
        document.querySelectorAll('.student-clickable').forEach(element => {
            element.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.studentIndex);
                const startIndex = (this.currentPage - 1) * this.itemsPerPage;
                const actualIndex = startIndex + index;
                const item = this.filteredData[actualIndex];
                const student = this.extractStudentFromItem(item);
                
                if (student) {
                    this.showStudentModal(student, item);
                }
            });
        });
    }

    renderCard(item, index) {
        const student = this.extractStudentFromItem(item);
        const cardClass = student ? 'data-card student-clickable' : 'data-card';
        const cardAttributes = student ? `data-student-index="${index}"` : '';

        switch (this.currentMode) {
            case 'logs':
                return `
                    <div class="${cardClass}" ${cardAttributes}>
                        <div class="card-header">
                            <div>
                                <h4 class="card-title">${this.safeText(item.student?.name)}</h4>
                                <p class="card-subtitle">${this.safeText(item.student?.rollNo)}</p>
                            </div>
                            <span class="status-badge status-${item.action?.toLowerCase()}">${this.safeText(item.action)}</span>
                        </div>
                        <div class="card-content">
                            <div class="card-field">
                                <span class="field-label">Course:</span>
                                <span class="field-value">${this.safeText(item.course?.name)}</span>
                            </div>
                            <div class="card-field">
                                <span class="field-label">User:</span>
                                <span class="field-value">${this.safeText(item.userEmailId)}</span>
                            </div>
                            <div class="card-field">
                                <span class="field-label">Date:</span>
                                <span class="field-value">${item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                `;
            case 'courses':
                const taProgress = item.taRequired > 0 ? (item.taAllocated?.length || 0) / item.taRequired * 100 : 0;
                return `
                    <div class="${cardClass}" ${cardAttributes}>
                        <div class="card-header">
                            <div>
                                <h4 class="card-title">${this.safeText(item.name)}</h4>
                                <p class="card-subtitle">${this.safeText(item.code)} • ${item.credits || 0} Credits</p>
                            </div>
                        </div>
                        <div class="card-content">
                            <div class="card-field">
                                <span class="field-label">Professor:</span>
                                <span class="field-value">${this.safeText(item.professor)}</span>
                            </div>
                            <div class="card-field">
                                <span class="field-label">Department:</span>
                                <span class="field-value">${this.safeText(item.department)}</span>
                            </div>
                            <div class="card-field">
                                <span class="field-label">Students:</span>
                                <span class="field-value">${item.totalStudents || 0}</span>
                            </div>
                            <div class="card-field">
                                <span class="field-label">TA Allocation:</span>
                                <span class="field-value">${item.taAllocated?.length || 0}/${item.taRequired || 0}</span>
                            </div>
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: ${taProgress}%"></div>
                            </div>
                        </div>
                    </div>
                `;
            case 'professors':
                return `
                    <div class="${cardClass}" ${cardAttributes}>
                        <div class="card-header">
                            <div>
                                <h4 class="card-title">${this.safeText(item.name)}</h4>
                                <p class="card-subtitle">${this.safeText(item.emailId)}</p>
                            </div>
                        </div>
                    </div>
                `;
            case 'students':
                return `
                    <div class="${cardClass}" ${cardAttributes}>
                        <div class="card-header">
                            <div>
                                <h4 class="card-title">${this.safeText(item.name)}</h4>
                                <p class="card-subtitle">${this.safeText(item.rollNo)} • ${this.safeText(item.program)}</p>
                            </div>
                            <span class="status-badge status-${item.allocationStatus === 1 ? 'allocated' : 'available'}">
                                ${item.allocationStatus === 1 ? 'Allocated' : 'Available'}
                            </span>
                        </div>
                        <div class="card-content">
                            <div class="card-field">
                                <span class="field-label">Department:</span>
                                <span class="field-value">${this.safeText(item.department)}</span>
                            </div>
                            <div class="card-field">
                                <span class="field-label">Email:</span>
                                <span class="field-value">${this.safeText(item.emailId)}</span>
                            </div>
                            ${item.cgpa ? `
                                <div class="card-field">
                                    <span class="field-label">CGPA:</span>
                                    <span class="field-value">${parseFloat(item.cgpa).toFixed(2)}</span>
                                </div>
                            ` : ''}
                            ${item.allocatedTA ? `
                                <div class="card-field">
                                    <span class="field-label">Allocated TA:</span>
                                    <span class="field-value">${this.safeText(item.allocatedTA)}</span>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            default:
                return '<div class="data-card">Unknown data type</div>';
        }
    }

    // FIXED: Safe text rendering to prevent "object object" display
    safeText(value) {
        if (value === null || value === undefined) return 'N/A';
        if (typeof value === 'object') {
            if (value.name) return value.name;
            if (value.department) return value.department;
            if (value.course) return value.course;
            return JSON.stringify(value);
        }
        return value.toString();
    }

    // FIXED: Proper student modal with object handling
    showStudentModal(student, originalItem = null) {
        if (!this.studentDetailModal) return;
        
        this.currentStudentData = { student, originalItem };
        
        // FIXED: Proper object value extraction and display
        const setElementText = (id, value) => {
            const element = document.getElementById(id);
            if (element) element.textContent = value;
        };
        
        setElementText('studentName', this.safeText(student.name));
        setElementText('studentEmail', this.safeText(student.emailId));
        setElementText('studentRollNo', this.safeText(student.rollNo));
        setElementText('studentProgram', this.safeText(student.program));
        setElementText('studentTAType', this.safeText(student.taType));
        
        // FIXED: Handle department object properly
        const department = this.extractDepartmentName(student.department);
        setElementText('studentDepartment', department);
        
        // Allocation status with badge
        const allocationStatus = student.allocationStatus === 1 ? 'Allocated' : 'Available';
        const statusElement = document.getElementById('studentAllocationStatus');
        if (statusElement) {
            statusElement.innerHTML = `<span class="status-badge status-${student.allocationStatus === 1 ? 'allocated' : 'available'}">${allocationStatus}</span>`;
        }
        
        // FIXED: Handle allocated TA object properly
        const allocatedTA = this.extractAllocatedTA(student.allocatedTA);
        setElementText('studentAllocatedTA', allocatedTA);
        
        const cgpa = student.cgpa ? parseFloat(student.cgpa).toFixed(2) : 'Not Available';
        setElementText('studentCGPA', cgpa);

        // FIXED: Proper array and object handling for preferences
        this.renderNonPreferences(this.ensureArray(student.nonPreferences));
        this.renderPreferencesTable('departmentPreferencesTable', this.ensureArray(student.departmentPreferences));
        this.renderPreferencesTable('nonDepartmentPreferencesTable', this.ensureArray(student.nonDepartmentPreferences));

        this.studentDetailModal.classList.remove('hidden');
    }

    // Helper methods for proper object extraction
    extractDepartmentName(department) {
        if (!department) return 'N/A';
        if (typeof department === 'string') return department;
        if (typeof department === 'object') {
            return department.department || department.name || 'N/A';
        }
        return 'N/A';
    }

    extractAllocatedTA(allocatedTA) {
        if (!allocatedTA) return 'Not Allocated';
        if (typeof allocatedTA === 'string') return allocatedTA;
        if (typeof allocatedTA === 'object') {
            return allocatedTA.name || allocatedTA.course || 'Not Allocated';
        }
        return 'Not Allocated';
    }

    ensureArray(value) {
        if (!value) return [];
        if (Array.isArray(value)) return value;
        return [value];
    }

    renderNonPreferences(nonPreferences) {
        const container = document.getElementById('nonPreferencesList');
        if (!container) return;
        
        if (!nonPreferences || nonPreferences.length === 0) {
            container.innerHTML = '<div class="empty-preferences">No non-preferences specified</div>';
            return;
        }

        container.innerHTML = nonPreferences.map(course => 
            `<div class="preference-item">${this.safeText(course)}</div>`
        ).join('');
    }

    renderPreferencesTable(containerId, preferences) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (!preferences || preferences.length === 0) {
            container.innerHTML = '<div class="empty-preferences">No preferences specified</div>';
            return;
        }

        container.innerHTML = `
            <table class="preferences-table">
                <thead>
                    <tr>
                        <th>Course Name</th>
                        <th>Grade</th>
                    </tr>
                </thead>
                <tbody>
                    ${preferences.map(pref => `
                        <tr>
                            <td>${this.safeText(pref.course || pref.name || pref)}</td>
                            <td>${this.formatGradeIndicator(pref.grade || 'N/A')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    formatGradeIndicator(grade) {
        if (!grade || grade === 'N/A') {
            return '<span class="grade-indicator grade-not-done">N/A</span>';
        }

        const gradeStr = grade.toString().toLowerCase();
        
        if (gradeStr.includes('course not done')) {
            return '<span class="grade-indicator grade-not-done">Course Not Done</span>';
        }
        
        if (gradeStr.includes('a+') || gradeStr.includes('a')) {
            return `<span class="grade-indicator grade-excellent">${grade}</span>`;
        }
        
        if (gradeStr.includes('b')) {
            return `<span class="grade-indicator grade-good">${grade}</span>`;
        }
        
        if (gradeStr.includes('c') || gradeStr.includes('d') || gradeStr.includes('f')) {
            return `<span class="grade-indicator grade-fair">${grade}</span>`;
        }
        
        return `<span class="grade-indicator grade-not-done">${grade}</span>`;
    }

    exportCurrentStudent() {
        if (!this.currentStudentData) return;
        
        const { student } = this.currentStudentData;
        const csv = this.convertStudentToCSV(student);
        this.downloadCSV(csv, `student-${student.rollNo || 'unknown'}.csv`);
        this.showToast('Student data exported', 'success');
    }

    convertStudentToCSV(student) {
        const rows = [
            ['Field', 'Value'],
            ['Name', this.safeText(student.name)],
            ['Email', this.safeText(student.emailId)],
            ['Roll Number', this.safeText(student.rollNo)],
            ['Program', this.safeText(student.program)],
            ['Department', this.extractDepartmentName(student.department)],
            ['TA Type', this.safeText(student.taType)],
            ['Allocation Status', student.allocationStatus === 1 ? 'Allocated' : 'Available'],
            ['Allocated TA', this.extractAllocatedTA(student.allocatedTA)],
            ['CGPA', student.cgpa ? parseFloat(student.cgpa).toFixed(2) : 'N/A']
        ];

        return rows.map(row => 
            row.map(field => `"${(field || '').toString().replace(/"/g, '""')}"`).join(',')
        ).join('\n');
    }

    hideStudentModal() {
        if (this.studentDetailModal) {
            this.studentDetailModal.classList.add('hidden');
        }
        this.currentStudentData = null;
    }

    getColumnsForMode() {
        switch (this.currentMode) {
            case 'logs':
                return [
                    { field: 'timestamp', label: 'Date' },
                    { field: 'student.name', label: 'Student' },
                    { field: 'action', label: 'Action' },
                    { field: 'course.name', label: 'Course' },
                    { field: 'userRole', label: 'User Role' },
                    { field: 'userEmailId', label: 'User Email' }
                ];
            case 'courses':
                return [
                    { field: 'name', label: 'Course Name' },
                    { field: 'code', label: 'Code' },
                    { field: 'department', label: 'Department' },
                    { field: 'credits', label: 'Credits' },
                    { field: 'professor', label: 'Professor' },
                    { field: 'totalStudents', label: 'Students' },
                    { field: 'taRequired', label: 'TA Required' },
                    { field: 'taAllocated', label: 'TA Allocated' }
                ];
            case 'professors':
                return [
                    { field: 'name', label: 'Name' },
                    { field: 'emailId', label: 'Email' }
                ];
            case 'students':
                return [
                    { field: 'name', label: 'Name' },
                    { field: 'rollNo', label: 'Roll No' },
                    { field: 'program', label: 'Program' },
                    { field: 'department', label: 'Department' },
                    { field: 'emailId', label: 'Email' },
                    { field: 'cgpa', label: 'CGPA' },
                    { field: 'allocationStatus', label: 'Status' },
                    { field: 'allocatedTA', label: 'Allocated TA' }
                ];
            default:
                return [];
        }
    }

    formatCellValue(item, column) {
        let value = this.getNestedValue(item, column.field);
        
        switch (column.field) {
            case 'timestamp':
                return value ? new Date(value).toLocaleDateString() : 'N/A';
            case 'action':
                return value ? `<span class="status-badge status-${value.toLowerCase()}">${value}</span>` : 'N/A';
            case 'taAllocated':
                return Array.isArray(value) ? value.length : (value || 0);
            case 'allocationStatus':
                return value === 1 ? '<span class="status-badge status-allocated">Allocated</span>' : '<span class="status-badge status-available">Available</span>';
            case 'cgpa':
                return value ? parseFloat(value).toFixed(2) : 'N/A';
            case 'student.name':
                return value ? `<span class="student-clickable" style="color: var(--color-primary); cursor: pointer; font-weight: var(--font-weight-medium);">${value}</span>` : 'N/A';
            case 'name':
                if (this.currentMode === 'students') {
                    return value ? `<span class="student-clickable" style="color: var(--color-primary); cursor: pointer; font-weight: var(--font-weight-medium);">${value}</span>` : 'N/A';
                }
                return this.safeText(value);
            default:
                return this.safeText(value);
        }
    }

    handleViewToggle() {
        if (!this.viewToggle) return;
        
        this.currentView = this.viewToggle.value;
        this.renderTable();
        this.showToast(`Switched to ${this.currentView} view`, 'info');
    }

    renderPagination() {
        const totalPages = Math.ceil(this.filteredData.length / this.itemsPerPage);
        
        if (totalPages <= 1) {
            if (this.paginationContainer) {
                this.paginationContainer.classList.add('hidden');
            }
            return;
        }
        
        if (this.paginationContainer) {
            this.paginationContainer.classList.remove('hidden');
        }
        
        const pageInfo = document.getElementById('pageInfo');
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (pageInfo) pageInfo.textContent = `Page ${this.currentPage} of ${totalPages}`;
        if (prevBtn) prevBtn.disabled = this.currentPage === 1;
        if (nextBtn) nextBtn.disabled = this.currentPage === totalPages;
    }

    changePage(direction) {
        const totalPages = Math.ceil(this.filteredData.length / this.itemsPerPage);
        const newPage = this.currentPage + direction;
        
        if (newPage >= 1 && newPage <= totalPages) {
            this.currentPage = newPage;
            this.renderTable();
            this.renderPagination();
        }
    }

    exportToCSV() {
        if (this.filteredData.length === 0) {
            this.showError('No data to export');
            this.showToast('No data available for export', 'error');
            return;
        }

        this.showLoading('Preparing export...');

        try {
            const columns = this.getColumnsForMode();
            const csvContent = [
                // Header
                columns.map(col => col.label).join(','),
                // Data rows
                ...this.filteredData.map(item => 
                    columns.map(col => {
                        let value = this.getNestedValue(item, col.field);
                        if (col.field === 'taAllocated' && Array.isArray(value)) {
                            value = value.length;
                        }
                        // Clean value for CSV
                        let cleanValue = this.safeText(value);
                        if (cleanValue.includes('<span')) {
                            // Remove HTML tags for CSV
                            cleanValue = cleanValue.replace(/<[^>]*>/g, '');
                        }
                        return `"${cleanValue.replace(/"/g, '""')}"`;
                    }).join(',')
                )
            ].join('\n');

            this.downloadCSV(csvContent, `${this.currentMode}-data.csv`);
            this.showToast(`Exported ${this.filteredData.length} records`, 'success');
        } catch (error) {
            this.showError(`Export failed: ${error.message}`);
            this.showToast('Export failed', 'error');
        } finally {
            this.hideLoading();
        }
    }

    downloadCSV(csvContent, filename) {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    showLoading(message = 'Loading...') {
        if (this.loadingMessage) {
            this.loadingMessage.textContent = message;
        }
        if (this.loadingOverlay) {
            this.loadingOverlay.classList.remove('hidden');
        }
    }

    hideLoading() {
        if (this.loadingOverlay) {
            this.loadingOverlay.classList.add('hidden');
        }
    }

    showError(message) {
        if (this.errorMessage) {
            this.errorMessage.textContent = message;
        }
        if (this.errorModal) {
            this.errorModal.classList.remove('hidden');
        }
    }

    hideError() {
        if (this.errorModal) {
            this.errorModal.classList.add('hidden');
        }
    }

    // FIXED: Enhanced sample data loader
    loadSampleData() {
        this.showLoading('Loading sample data...');
        
        // Use setTimeout to simulate loading and ensure UI updates
        setTimeout(() => {
            try {
                const sampleStudents = [
                    {
                        "_id": "687e2cee056d09077c873785",
                        "name": "Rouf Rahman Sheikh",
                        "emailId": "roufs@iiitd.ac.in",
                        "rollNo": "PhD22106",
                        "program": "PhD",
                        "department": "ECE",
                        "taType": "Credit",
                        "allocationStatus": 1,
                        "allocatedTA": "Quantum Materials & Devices",
                        "cgpa": 8.55,
                        "nonPreferences": ["Signals and Systems", "Digital Circuits", "Circuit Theory & Devices"],
                        "departmentPreferences": [
                            {"course": "Quantum Materials & Devices", "grade": "A+(10)"},
                            {"course": "Quantum Mechanics", "grade": "A+(10)"}
                        ],
                        "nonDepartmentPreferences": [
                            {"course": "Advanced Digital Communications", "grade": "Course Not Done"},
                            {"course": "Digital VLSI Design", "grade": "Course Not Done"},
                            {"course": "Applied Ethics", "grade": "Course Not Done"},
                            {"course": "Computer Architecture", "grade": "Course Not Done"},
                            {"course": "Foundations of Finance", "grade": "Course Not Done"}
                        ]
                    },
                    {
                        "_id": "687e2cee056d09077c873786",
                        "name": "Alice Johnson",
                        "emailId": "alice@iiitd.ac.in",
                        "rollNo": "PhD22107",
                        "program": "PhD",
                        "department": "CSE",
                        "taType": "Paid",
                        "allocationStatus": 0,
                        "allocatedTA": null,
                        "cgpa": 9.2,
                        "nonPreferences": ["Database Systems", "Operating Systems"],
                        "departmentPreferences": [
                            {"course": "Machine Learning", "grade": "A+(10)"},
                            {"course": "Data Structures", "grade": "A(9)"}
                        ],
                        "nonDepartmentPreferences": [
                            {"course": "Psychology", "grade": "B+(8)"},
                            {"course": "Economics", "grade": "Course Not Done"}
                        ]
                    },
                    {
                        "_id": "687e2cee056d09077c873787",
                        "name": "John Smith",
                        "emailId": "johns@iiitd.ac.in",
                        "rollNo": "B20105",
                        "program": "B.Tech 4th Year",
                        "department": "CSE",
                        "taType": "Credit",
                        "allocationStatus": 1,
                        "allocatedTA": "Introduction to Programming",
                        "cgpa": 7.8,
                        "nonPreferences": ["Advanced Mathematics", "Physics"],
                        "departmentPreferences": [
                            {"course": "Introduction to Programming", "grade": "B+(8)"},
                            {"course": "Data Structures", "grade": "A(9)"}
                        ],
                        "nonDepartmentPreferences": [
                            {"course": "Business Studies", "grade": "C+(7)"},
                            {"course": "Literature", "grade": "Course Not Done"}
                        ]
                    },
                    {
                        "_id": "687e2cee056d09077c873788",
                        "name": "Sarah Wilson",
                        "emailId": "sarah@iiitd.ac.in",
                        "rollNo": "M21203",
                        "program": "M.Tech 2nd Year",
                        "department": "ECE",
                        "taType": "Credit",
                        "allocationStatus": 1,
                        "allocatedTA": "Signal Processing",
                        "cgpa": 8.9,
                        "nonPreferences": ["Quantum Computing"],
                        "departmentPreferences": [
                            {"course": "Signal Processing", "grade": "A+(10)"},
                            {"course": "Digital Signal Processing", "grade": "A(9)"}
                        ],
                        "nonDepartmentPreferences": [
                            {"course": "Machine Learning", "grade": "B+(8)"}
                        ]
                    }
                ];

                this.currentData = sampleStudents;
                this.currentMode = 'students';
                this.filteredData = [...sampleStudents];
                this.currentPage = 1;
                this.activeFilters = {};
                this.searchTerm = '';
                
                this.showDataSection();
                this.renderData();
                
                this.showToast(`Loaded ${sampleStudents.length} sample student records`, 'success');
            } catch (error) {
                this.showError(`Failed to load sample data: ${error.message}`);
                this.showToast('Failed to load sample data', 'error');
            } finally {
                this.hideLoading();
            }
        }, 500);
    }
}

// Initialize the app when DOM is ready
new JSONVisualizer();