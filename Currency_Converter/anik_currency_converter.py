"""
Currency Converter CLI Application
Python OOP Project - Module 4

Features:
- CurrencyConverter class with class/instance/static methods
- Logger class for demonstrating Association
- User-friendly CLI interface
"""


class Logger:
    """Logger class - keeps a history of all conversions (Association)"""

    def __init__(self):
        self.history = []

    def log(self, user, amount, result):
        """Record and display a conversion log entry."""
        entry = {"user": user, "amount": amount, "result": result}
        self.history.append(entry)

        print(f"\n{'='*50}")
        print(f"         CONVERSION LOG")
        print(f"{'='*50}")
        print(f"User      : {user}")
        print(f"Amount    : {amount}")
        print(f"Result    : {result}")
        print(f"{'='*50}\n")


class CurrencyConverter:
    """
    CurrencyConverter class - core conversion logic.

    Class attribute : exchange_rates (rates for all supported currencies)
    Instance attributes: amount, from_currency, to_currency
    """

    exchange_rates = {
        'USD': 1.0,      # Base currency (US Dollar)
        'BDT': 110.0,    # Bangladeshi Taka
        'EUR': 0.85,     # Euro
        'GBP': 0.73,     # British Pound
        'INR': 83.0,     # Indian Rupee
        'JPY': 149.0,    # Japanese Yen
        'CAD': 1.36,     # Canadian Dollar
        'AUD': 1.52      # Australian Dollar
    }

    def __init__(self, amount, from_currency, to_currency):
        self.amount = amount
        self.from_currency = from_currency.upper()
        self.to_currency = to_currency.upper()

    def convert(self):
        """
        Perform the currency conversion.

        Returns the formatted result string on success.
        Raises ValueError for invalid or missing currency codes.
        """
        if not self.validate_currency(self.from_currency):
            raise ValueError(f"'{self.from_currency}' is not a valid currency code.")

        if not self.validate_currency(self.to_currency):
            raise ValueError(f"'{self.to_currency}' is not a valid currency code.")

        # Step 1: Convert to USD (base currency)
        amount_in_usd = self.amount / self.exchange_rates[self.from_currency]

        # Step 2: Convert from USD to target currency
        converted_amount = amount_in_usd * self.exchange_rates[self.to_currency]

        return f"{self.amount} {self.from_currency} = {converted_amount:.2f} {self.to_currency}"

    @classmethod
    def update_rate(cls, currency, new_rate):
        """Update the exchange rate for a given currency."""
        currency = currency.upper()

        if currency in cls.exchange_rates:
            old_rate = cls.exchange_rates[currency]
            cls.exchange_rates[currency] = new_rate
            print(f"\n✓ Rate updated successfully!")
            print(f"  {currency}: {old_rate} → {new_rate}")
        else:
            print(f"\n✗ Error: '{currency}' not found in exchange rates.")

    @staticmethod
    def validate_currency(currency_code):
        """Return True if the currency code exists in exchange_rates."""
        return currency_code.upper() in CurrencyConverter.exchange_rates

    @classmethod
    def show_available_currencies(cls):
        """Display all supported currencies and their rates."""
        print("\n" + "="*50)
        print("      AVAILABLE CURRENCIES")
        print("="*50)
        for currency, rate in cls.exchange_rates.items():
            print(f"  {currency:5} - Rate: {rate:8.2f} (relative to USD)")
        print("="*50)


def main():
    """Main program - CLI interface."""

    print("\n" + "="*50)
    print("   💱 CURRENCY CONVERTER CLI APP 💱")
    print("="*50)

    logger = Logger()

    user_name = input("\nEnter your name: ").strip()
    if not user_name:
        user_name = "Guest"

    print(f"\nWelcome, {user_name}! 👋")

    while True:
        CurrencyConverter.show_available_currencies()

        print("\nOptions:")
        print("  1. Convert Currency")
        print("  2. Update Exchange Rate")
        print("  3. Exit")

        choice = input("\nSelect an option (1-3): ").strip()

        if choice == '1':
            try:
                amount = float(input("\nEnter amount: "))

                if amount <= 0:
                    print("✗ Amount must be greater than 0!")
                    continue

                from_curr = input("From currency (e.g., USD): ").strip()
                to_curr = input("To currency (e.g., BDT): ").strip()

                if not from_curr or not to_curr:
                    print("✗ Currency code cannot be empty!")
                    continue

                converter = CurrencyConverter(amount, from_curr, to_curr)
                result = converter.convert()

                print(f"\n✓ Conversion Successful!")
                print(f"  {result}")
                logger.log(user_name, amount, result)

            except ValueError as e:
                print(f"\n✗ {e}")
            except Exception as e:
                print(f"\n✗ An error occurred: {e}")

        elif choice == '2':
            try:
                currency = input("\nEnter currency code to update (e.g., BDT): ").strip()

                if not currency:
                    print("✗ Currency code cannot be empty!")
                    continue

                new_rate = float(input(f"Enter new rate for {currency.upper()}: "))

                if new_rate <= 0:
                    print("✗ Rate must be greater than 0!")
                    continue

                CurrencyConverter.update_rate(currency, new_rate)

            except ValueError:
                print("\n✗ Invalid input! Please enter a valid number for rate.")
            except Exception as e:
                print(f"\n✗ An error occurred: {e}")

        elif choice == '3':
            print("\n" + "="*50)
            print("  Thank you for using Currency Converter! 👋")
            print("="*50 + "\n")
            break

        else:
            print("\n✗ Invalid option! Please select 1, 2, or 3.")


if __name__ == "__main__":
    main()
