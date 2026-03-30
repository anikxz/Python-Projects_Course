from contact_manager import ContactManager


def display_menu():
    print("\n=========== MENU ===========")
    print("1. Add Contact")
    print("2. View Contacts")
    print("3. Search Contact")
    print("4. Remove Contact")
    print("5. Exit")
    print("============================")


def add_contact_menu(manager):
    try:
        name = input("\nEnter Name: ").strip()
        phone = input("Enter Phone Number: ").strip()
        email = input("Enter Email: ").strip()
        address = input("Enter Address: ").strip()

        if not name or not phone or not email or not address:
            print("\nError: All fields are required. Please try again.")
            return

        manager.add_contact(name, phone, email, address)

    except KeyboardInterrupt:
        print("\n\nOperation cancelled.")
    except Exception as e:
        print(f"\nUnexpected error: {e}")


def search_contact_menu(manager):
    try:
        search_term = input("\nEnter search term (name/email/phone): ").strip()
        if not search_term:
            print("\nError: Search term cannot be empty.")
            return
        manager.search_contacts(search_term)
    except KeyboardInterrupt:
        print("\n\nSearch cancelled.")
    except Exception as e:
        print(f"\nUnexpected error: {e}")


def remove_contact_menu(manager):
    try:
        phone = input("\nEnter the phone number of the contact to delete: ").strip()
        if not phone:
            print("\nError: Phone number cannot be empty.")
            return
        manager.remove_contact(phone)
    except KeyboardInterrupt:
        print("\n\nDeletion cancelled.")
    except Exception as e:
        print(f"\nUnexpected error: {e}")


def main():
    print("\nWelcome to the Contact Book CLI System!")
    manager = ContactManager('contacts.csv')

    while True:
        try:
            display_menu()
            choice = input("\nEnter your choice: ").strip()

            if choice == '1':
                add_contact_menu(manager)
            elif choice == '2':
                manager.view_all_contacts()
            elif choice == '3':
                search_contact_menu(manager)
            elif choice == '4':
                remove_contact_menu(manager)
            elif choice == '5':
                print("\nThank you for using the Contact Book CLI System. Goodbye!")
                break
            else:
                print("\nError: Invalid choice. Please select a number between 1 and 5.")

        except KeyboardInterrupt:
            print("\n\nProgram interrupted. Goodbye!")
            break
        except Exception as e:
            print(f"\nUnexpected error: {e}")


if __name__ == "__main__":
    main()
