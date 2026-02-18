// Library Management System JavaScript

class LibraryManagementSystem {
    constructor() {
        this.books = JSON.parse(localStorage.getItem('libraryBooks')) || [];
        this.currentFilter = 'all';
        this.searchQuery = '';
        
        this.initializeEventListeners();
        this.updateStats();
        this.renderBooks();
        this.addSampleBooks();
    }

    // Initialize all event listeners
    initializeEventListeners() {
        // Add book form
        document.getElementById('addBookForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addBook();
        });

        // Search functionality
        document.getElementById('searchBooks').addEventListener('input', (e) => {
            this.searchQuery = e.target.value.toLowerCase();
            this.renderBooks();
        });

        // Filter functionality
        document.getElementById('filterStatus').addEventListener('change', (e) => {
            this.currentFilter = e.target.value;
            this.renderBooks();
        });

        // Modal close functionality
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal();
            }
        });
    }

    // Add a new book
    addBook() {
        const titleInput = document.getElementById('bookTitle');
        const title = titleInput.value.trim();
        
        if (!title) {
            this.showToast('Please enter a book title', 'error');
            return;
        }

        // Check if book already exists
        if (this.books.some(book => book.title.toLowerCase() === title.toLowerCase())) {
            this.showToast('Book already exists in the library', 'error');
            return;
        }

        const newBook = {
            id: Date.now(),
            title: title,
            isBorrowed: false,
            addedDate: new Date().toISOString(),
            borrowedDate: null,
            returnedDate: null
        };

        this.books.push(newBook);
        this.saveToLocalStorage();
        this.updateStats();
        this.renderBooks();
        
        titleInput.value = '';
        this.showToast(`"${title}" has been added to the library`, 'success');
        
        // Add animation to the new book card
        setTimeout(() => {
            const newBookCard = document.querySelector(`[data-book-id="${newBook.id}"]`);
            if (newBookCard) {
                newBookCard.style.animation = 'bookSlideIn 0.5s ease';
            }
        }, 100);
    }

    // Display all books
    renderBooks() {
        const booksGrid = document.getElementById('booksGrid');
        const filteredBooks = this.getFilteredBooks();
        
        if (filteredBooks.length === 0) {
            booksGrid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-books" style="font-size: 4rem; color: #ccc; margin-bottom: 20px;"></i>
                    <h3>No books found</h3>
                    <p>${this.searchQuery ? 'Try adjusting your search terms' : 'Add some books to get started!'}</p>
                </div>
            `;
            return;
        }

        booksGrid.innerHTML = filteredBooks.map(book => this.createBookCard(book)).join('');
        
        // Add event listeners to book cards
        this.addBookCardEventListeners();
    }

    // Create HTML for a book card
    createBookCard(book) {
        const statusClass = book.isBorrowed ? 'borrowed' : 'available';
        const statusText = book.isBorrowed ? 'Borrowed' : 'Available';
        const statusIcon = book.isBorrowed ? 'fas fa-hand-holding' : 'fas fa-check-circle';
        
        return `
            <div class="book-card ${statusClass}" data-book-id="${book.id}">
                <div class="book-title">${this.highlightSearchQuery(book.title)}</div>
                <div class="book-status ${statusClass}">
                    <i class="${statusIcon}"></i> ${statusText}
                </div>
                <div class="book-actions">
                    ${book.isBorrowed ? 
                        `<button class="btn btn-success" onclick="library.returnBook(${book.id})">
                            <i class="fas fa-undo"></i> Return
                        </button>` :
                        `<button class="btn btn-secondary" onclick="library.borrowBook(${book.id})">
                            <i class="fas fa-hand-holding"></i> Borrow
                        </button>`
                    }
                    <button class="btn btn-primary" onclick="library.showBookDetails(${book.id})">
                        <i class="fas fa-info-circle"></i> Details
                    </button>
                    <button class="btn btn-secondary" onclick="library.deleteBook(${book.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
    }

    // Add event listeners to book cards
    addBookCardEventListeners() {
        const bookCards = document.querySelectorAll('.book-card');
        bookCards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('button')) {
                    const bookId = parseInt(card.dataset.bookId);
                    this.showBookDetails(bookId);
                }
            });
        });
    }

    // Borrow a book
    borrowBook(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (book && !book.isBorrowed) {
            book.isBorrowed = true;
            book.borrowedDate = new Date().toISOString();
            this.saveToLocalStorage();
            this.updateStats();
            this.renderBooks();
            this.showToast(`"${book.title}" has been borrowed`, 'success');
        }
    }

    // Return a book
    returnBook(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (book && book.isBorrowed) {
            book.isBorrowed = false;
            book.returnedDate = new Date().toISOString();
            this.saveToLocalStorage();
            this.updateStats();
            this.renderBooks();
            this.showToast(`"${book.title}" has been returned`, 'success');
        }
    }

    // Delete a book
    deleteBook(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (book) {
            if (confirm(`Are you sure you want to delete "${book.title}"?`)) {
                this.books = this.books.filter(b => b.id !== bookId);
                this.saveToLocalStorage();
                this.updateStats();
                this.renderBooks();
                this.showToast(`"${book.title}" has been removed from the library`, 'success');
            }
        }
    }

    // Show book details in modal
    showBookDetails(bookId) {
        const book = this.books.find(b => b.id === bookId);
        if (!book) return;

        const modal = document.getElementById('bookModal');
        const bookDetails = document.getElementById('bookDetails');
        
        const formatDate = (dateString) => {
            if (!dateString) return 'N/A';
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        };

        bookDetails.innerHTML = `
            <div class="book-detail-item">
                <strong>Title:</strong> ${book.title}
            </div>
            <div class="book-detail-item">
                <strong>Status:</strong> 
                <span class="book-status ${book.isBorrowed ? 'borrowed' : 'available'}">
                    ${book.isBorrowed ? 'Borrowed' : 'Available'}
                </span>
            </div>
            <div class="book-detail-item">
                <strong>Added:</strong> ${formatDate(book.addedDate)}
            </div>
            ${book.borrowedDate ? `
                <div class="book-detail-item">
                    <strong>Borrowed:</strong> ${formatDate(book.borrowedDate)}
                </div>
            ` : ''}
            ${book.returnedDate ? `
                <div class="book-detail-item">
                    <strong>Returned:</strong> ${formatDate(book.returnedDate)}
                </div>
            ` : ''}
            <div class="book-detail-actions">
                ${book.isBorrowed ? 
                    `<button class="btn btn-success" onclick="library.returnBook(${book.id}); library.closeModal();">
                        <i class="fas fa-undo"></i> Return Book
                    </button>` :
                    `<button class="btn btn-secondary" onclick="library.borrowBook(${book.id}); library.closeModal();">
                        <i class="fas fa-hand-holding"></i> Borrow Book
                    </button>`
                }
            </div>
        `;

        modal.style.display = 'block';
    }

    // Close modal
    closeModal() {
        document.getElementById('bookModal').style.display = 'none';
    }

    // Get filtered books based on search and filter
    getFilteredBooks() {
        let filtered = this.books;

        // Apply status filter
        if (this.currentFilter === 'available') {
            filtered = filtered.filter(book => !book.isBorrowed);
        } else if (this.currentFilter === 'borrowed') {
            filtered = filtered.filter(book => book.isBorrowed);
        }

        // Apply search filter
        if (this.searchQuery) {
            filtered = filtered.filter(book => 
                book.title.toLowerCase().includes(this.searchQuery)
            );
        }

        return filtered;
    }

    // Highlight search query in book titles
    highlightSearchQuery(title) {
        if (!this.searchQuery) return title;
        
        const regex = new RegExp(`(${this.searchQuery})`, 'gi');
        return title.replace(regex, '<mark>$1</mark>');
    }

    // Update statistics
    updateStats() {
        const totalBooks = this.books.length;
        const borrowedBooks = this.books.filter(book => book.isBorrowed).length;
        const availableBooks = totalBooks - borrowedBooks;

        document.getElementById('totalBooks').textContent = totalBooks;
        document.getElementById('borrowedBooks').textContent = borrowedBooks;
        document.getElementById('availableBooks').textContent = availableBooks;
    }

    // Save books to localStorage
    saveToLocalStorage() {
        localStorage.setItem('libraryBooks', JSON.stringify(this.books));
    }

    // Show toast notification
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type} show`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Add sample books for demonstration
    addSampleBooks() {
        if (this.books.length === 0) {
            const sampleBooks = [
                { id: 1, title: 'The Great Gatsby', isBorrowed: false, addedDate: new Date().toISOString() },
                { id: 2, title: 'To Kill a Mockingbird', isBorrowed: true, addedDate: new Date().toISOString(), borrowedDate: new Date().toISOString() },
                { id: 3, title: '1984', isBorrowed: false, addedDate: new Date().toISOString() },
                { id: 4, title: 'Pride and Prejudice', isBorrowed: false, addedDate: new Date().toISOString() },
                { id: 5, title: 'The Catcher in the Rye', isBorrowed: true, addedDate: new Date().toISOString(), borrowedDate: new Date().toISOString() }
            ];
            
            this.books = sampleBooks;
            this.saveToLocalStorage();
            this.updateStats();
            this.renderBooks();
        }
    }

    // Export books data
    exportBooks() {
        const dataStr = JSON.stringify(this.books, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'library_books.json';
        link.click();
        URL.revokeObjectURL(url);
    }

    // Import books data
    importBooks(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importedBooks = JSON.parse(e.target.result);
                if (Array.isArray(importedBooks)) {
                    this.books = importedBooks;
                    this.saveToLocalStorage();
                    this.updateStats();
                    this.renderBooks();
                    this.showToast('Books imported successfully', 'success');
                } else {
                    this.showToast('Invalid file format', 'error');
                }
            } catch (error) {
                this.showToast('Error reading file', 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Initialize the library system when the page loads
let library;
document.addEventListener('DOMContentLoaded', () => {
    library = new LibraryManagementSystem();
    
    // Add CSS for book slide-in animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes bookSlideIn {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        
        .empty-state {
            text-align: center;
            padding: 60px 20px;
            color: #666;
        }
        
        .empty-state h3 {
            margin-bottom: 10px;
            color: #333;
        }
        
        .book-detail-item {
            margin-bottom: 15px;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        
        .book-detail-actions {
            margin-top: 20px;
            text-align: center;
        }
        
        mark {
            background: #fff3cd;
            color: #856404;
            padding: 2px 4px;
            border-radius: 4px;
        }
    `;
    document.head.appendChild(style);
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case 'n':
                e.preventDefault();
                document.getElementById('bookTitle').focus();
                break;
            case 's':
                e.preventDefault();
                document.getElementById('searchBooks').focus();
                break;
        }
    }
    
    // Escape key to close modal
    if (e.key === 'Escape') {
        library.closeModal();
    }
});

// Add drag and drop functionality for book cards
document.addEventListener('DOMContentLoaded', () => {
    const booksGrid = document.getElementById('booksGrid');
    
    booksGrid.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    });
    
    booksGrid.addEventListener('drop', (e) => {
        e.preventDefault();
        const bookId = e.dataTransfer.getData('text/plain');
        const book = library.books.find(b => b.id === parseInt(bookId));
        
        if (book) {
            if (book.isBorrowed) {
                library.returnBook(book.id);
            } else {
                library.borrowBook(book.id);
            }
        }
    });
});

// Add touch gestures for mobile
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

document.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const diffX = touchStartX - touchEndX;
    const diffY = touchStartY - touchEndY;
    
    // Swipe left to right (show stats)
    if (Math.abs(diffX) > Math.abs(diffY) && diffX < -50) {
        document.querySelector('.header-stats').style.transform = 'translateX(0)';
    }
    
    // Swipe right to left (hide stats)
    if (Math.abs(diffX) > Math.abs(diffY) && diffX > 50) {
        document.querySelector('.header-stats').style.transform = 'translateX(100%)';
    }
});
