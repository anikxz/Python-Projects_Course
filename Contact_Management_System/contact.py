class Contact:
    def __init__(self, name, phone, email, address):
        self.name = self.validate_name(name)
        self.phone = self.validate_phone(phone)
        self.email = email.strip()
        self.address = address.strip()

    @staticmethod
    def validate_name(name):
        if not isinstance(name, str):
            raise ValueError("The contact's name must be a string.")
        name = name.strip()
        if not name:
            raise ValueError("The contact's name cannot be empty.")
        return name

    @staticmethod
    def validate_phone(phone):
        phone = str(phone).strip()
        if not phone:
            raise ValueError("The phone number cannot be empty.")
        if not phone.isdigit():
            raise ValueError("The phone number must contain only digits (0-9).")
        if len(phone) < 10:
            raise ValueError("The phone number must be at least 10 digits long.")
        return phone

    def to_dict(self):
        return {
            'name': self.name,
            'phone': self.phone,
            'email': self.email,
            'address': self.address
        }

    @staticmethod
    def from_dict(data):
        return Contact(
            name=data['name'],
            phone=data['phone'],
            email=data['email'],
            address=data['address']
        )

    def matches_search(self, search_term):
        search_term = search_term.lower()
        return (search_term in self.name.lower() or
                search_term in self.phone or
                search_term in self.email.lower() or
                search_term in self.address.lower())

    def __str__(self):
        return (f"Name   : {self.name}\n"
                f"Phone  : {self.phone}\n"
                f"Email  : {self.email}\n"
                f"Address: {self.address}")
