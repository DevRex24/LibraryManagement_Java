import java.util.ArrayList;
import java.util.Scanner;

class Book {
    String title;
    boolean isBorrowed;

    Book(String title) {
        this.title = title;
        this.isBorrowed = false;
    }
}

public class LibraryManagementSystem {
    static ArrayList<Book> books = new ArrayList<>();
    static Scanner scanner = new Scanner(System.in);

    public static void main(String[] args) {
        int choice;

        System.out.println("Library Management System!");

        do {
            System.out.println("\nMenu:");
            System.out.println("1. Add Book");
            System.out.println("2. Display Books");
            System.out.println("3. Borrow Book");
            System.out.println("4. Return Book");
            System.out.println("5. Exit");
            System.out.print("Enter choice: ");
            choice = scanner.nextInt();
            scanner.nextLine();

            switch (choice) {
                case 1: addBook(); break;
                case 2: displayBooks(); break;
                case 3: borrowBook(); break;
                case 4: returnBook(); break;
                case 5: System.out.println("Goodbye!"); break;
                default: System.out.println("Invalid choice!");
            }
        } while (choice != 5);
    }

    static void addBook() {
        System.out.print("Enter book title: ");
        String title = scanner.nextLine();
        books.add(new Book(title));
        System.out.println("Book added successfully.");
    }

    static void displayBooks() {
        System.out.println("\nAvailable Books:");
        for (int i = 0; i < books.size(); i++) {
            Book b = books.get(i);
            String status = b.isBorrowed ? "(Borrowed)" : "(Available)";
            System.out.println((i + 1) + ". " + b.title + " " + status);
        }
    }

    static void borrowBook() {
        displayBooks();
        System.out.print("Enter book number to borrow: ");
        int index = scanner.nextInt() - 1;
        if (index >= 0 && index < books.size()) {
            Book b = books.get(index);
            if (!b.isBorrowed) {
                b.isBorrowed = true;
                System.out.println("You borrowed \"" + b.title + "\"");
            } else {
                System.out.println("Book is already borrowed.");
            }
        } else {
            System.out.println("Invalid book number.");
        }
    }

    static void returnBook() {
        displayBooks();
        System.out.print("Enter book number to return: ");
        int index = scanner.nextInt() - 1;
        if (index >= 0 && index < books.size()) {
            Book b = books.get(index);
            if (b.isBorrowed) {
                b.isBorrowed = false;
                System.out.println("You returned \"" + b.title + "\"");
            } else {
                System.out.println("Book was not borrowed.");
            }
        } else {
            System.out.println("Invalid book number.");
        }
    }
}
