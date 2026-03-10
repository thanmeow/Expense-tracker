<?php
$host = 'localhost';
$user = 'root'; // default xampp user
$pass = ''; // default xampp pass
$dbname = 'expense_tracker';

$conn = new mysqli($host, $user, $pass, $dbname);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>
