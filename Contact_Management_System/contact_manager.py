import csv
import os
from contact import Contact

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))


class ContactManager:
    def __init__(self, filename='contacts.csv'):
        self.filename = os.path.join(SCRIPT_DIR, filename)
        self.contacts = []
        self.load_contacts()

    def load_contacts(self):
        if not os.path.exists(self.filename):
            print("No existing contact file found. Starting with empty contact book.")
            return

        try:
            print(f"Loading contacts from {self.filename}...", end=" ")
            with open(self.filename, 'r', encoding='utf-8-sig', newline='') as file:
                reader = csv.DictReader(file)
                self.contacts = []
                for row in reader:
                    try:
                        contact = Contact.from_dict(row)
                        self.contacts.append(contact)
                    except ValueError as e:
                        print(f"\nWarning: Skipping invalid contact: {e}")
            print("Done!")
        except Exception as e:
            print(f"\nError loading contacts: {e}")
            self.contacts = []

    def save_contacts(self):
        try:
            with open(self.filename, 'w', newline='', encoding='utf-8') as file:
                if self.contacts:
                    fieldnames = ['name', 'phone', 'email', 'address']
                    writer = csv.DictWriter(file, fieldnames=fieldnames)
                    writer.writeheader()
                    for contact in self.contacts:
                        writer.writerow(contact.to_dict())
        except Exception as e:
            print(f"Error saving contacts: {e}")

    def phone_exists(self, phone):
        return any(contact.phone == phone for contact in self.contacts)

    def add_contact(self, name, phone, email, address):
        try:
            contact = Contact(name, phone, email, address)
            if self.phone_exists(contact.phone):
                print("\nError: Phone number already exists for another contact.")
                return False
            self.contacts.append(contact)
            self.save_contacts()
            print("\nContact added successfully!")
            return True
        except ValueError as e:
            print(f"\nError: {e}")
            return False
        except Exception as e:
            print(f"\nUnexpected error: {e}")
            return False

    def view_all_contacts(self):
        if not self.contacts:
            print("\nNo contacts found. Your contact book is empty.")
            return

        print("\n===== All Contacts =====")
        for index, contact in enumerate(self.contacts, start=1):
            print(f"\n{index}. {contact}")
            if index < len(self.contacts):
                print("-" * 24)
        print("========================")
        print(f"Total: {len(self.contacts)} contact(s)")

    def search_contacts(self, search_term):
        if not search_term:
            print("\nError: Search term cannot be empty.")
            return []

        matches = [contact for contact in self.contacts
                   if contact.matches_search(search_term)]

        if not matches:
            print(f"\nNo contacts found matching '{search_term}'.")
            return []

        print(f"\nSearch Result:")
        for index, contact in enumerate(matches, start=1):
            print(f"\n{index}. {contact}")
            if index < len(matches):
                print("-" * 24)

        return matches

    def remove_contact(self, phone):
        contact_to_remove = None
        for contact in self.contacts:
            if contact.phone == phone:
                contact_to_remove = contact
                break

        if not contact_to_remove:
            print(f"\nError: No contact found with phone number {phone}.")
            return False

        confirmation = input(f"\nAre you sure you want to delete contact numbers {phone}? (y/n): ").strip().lower()

        if confirmation in ('y', 'yes'):
            self.contacts.remove(contact_to_remove)
            self.save_contacts()
            print("\nContact deleted successfully!")
            return True
        else:
            print("\nDeletion cancelled.")
            return False
