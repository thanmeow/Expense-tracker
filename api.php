<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, PUT, DELETE");

require 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'POST':
        $data = json_decode(file_get_contents("php://input"), true);
        
        $date = $conn->real_escape_string($data['date'] ?? '');
        $category = $conn->real_escape_string($data['category'] ?? '');
        $amount = isset($data['amount']) ? (float)$data['amount'] : 0;
        $description = $conn->real_escape_string($data['description'] ?? '');

        if (empty($date) || empty($category) || $amount <= 0 || empty($description)) {
            echo json_encode(["status" => "error", "message" => "All fields are required and amount must be greater than 0."]);
            exit;
        }

        $sql = "INSERT INTO expenses (date, category, amount, description) VALUES ('$date', '$category', $amount, '$description')";
        
        if ($conn->query($sql) === TRUE) {
            echo json_encode(["status" => "success", "message" => "Expense added successfully!"]);
        } else {
            echo json_encode(["status" => "error", "message" => "Error: " . $conn->error]);
        }
        break;

    case 'GET':
        // Fetch expenses
        $sql = "SELECT * FROM expenses ORDER BY date DESC, id DESC";
        $result = $conn->query($sql);
        $expenses = [];
        if ($result && $result->num_rows > 0) {
            while ($row = $result->fetch_assoc()) {
                $expenses[] = $row;
            }
        }
        echo json_encode(["status" => "success", "data" => $expenses]);
        break;
        
    // PUT and DELETE can be handled later
}

$conn->close();
?>
