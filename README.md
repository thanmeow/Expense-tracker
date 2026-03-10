# Personal Expense Tracker

A full-stack web application designed to help you track your daily expenses easily. The application allows users to add, view, and analyze their expenses with an intuitive, responsive user interface.

## Features

- **Add New Expenses:** Easily record your expenses with date, category, amount, and description.
- **Categorize Expenses:** Predefined categories such as Food, Travel, Shopping, Bills, and Other.
- **View Recent Expenses:** All recorded expenses are displayed in a clean table format.
- **Visual Analytics:** View interactive charts for expenses by category and monthly spending overviews using Chart.js.
- **Total Tracking:** See your total accumulated expenses at a glance.

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla JS), [Chart.js](https://www.chartjs.org/) (for data visualization)
- **Backend:** PHP
- **Database:** MySQL

## Prerequisites

- Local web server environment like [XAMPP](https://www.apachefriends.org/index.html), WAMP, or MAMP.
- PHP installed and configured.
- MySQL database server.

## Setup Instructions

1. **Clone or Download the Project:**
   Extract or clone the project folder into your local web server directory:
   - For XAMPP: `C:\xampp\htdocs\expense tracker`
   - For WAMP: `C:\wamp\www\expense tracker`
   - For MAMP: `/Applications/MAMP/htdocs/expense tracker`

2. **Database Setup:**
   - Open your MySQL management tool (e.g., [phpMyAdmin](http://localhost/phpmyadmin/)).
   - Import the `database.sql` file provided in the root directory to create the `expense_tracker` database and the `expenses` table.
   - Alternatively, you can manually run the SQL commands from `database.sql`:
     ```sql
     CREATE DATABASE IF NOT EXISTS expense_tracker;
     USE expense_tracker;
     
     CREATE TABLE IF NOT EXISTS expenses (
         id INT AUTO_INCREMENT PRIMARY KEY,
         date DATE NOT NULL,
         category VARCHAR(50) NOT NULL,
         amount DECIMAL(10, 2) NOT NULL,
         description TEXT,
         created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
     );
     ```

3. **Database Configuration:**
   - The application connects to MySQL with the default XAMPP credentials (`root` user, empty password).
   - If your database has different credentials, update the `config.php` file:
     ```php
     $host = 'localhost';
     $user = 'your_username';
     $pass = 'your_password';
     $dbname = 'expense_tracker';
     ```

4. **Run the Application:**
   - Start Apache and MySQL from your XAMPP/WAMP control panel.
   - Open your web browser and navigate to `http://localhost/expense tracker/`.
   - Start tracking your expenses!

## Contributing

Feel free to fork this project and submit pull requests to add new features or fix issues. Contributions are always welcome!
