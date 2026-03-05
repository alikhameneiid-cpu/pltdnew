<?php
// api.php - Central API Router for KSWEB
require_once 'config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$request = $_GET['route'] ?? '';
$input = json_decode(file_get_contents('php://input'), true);

// Simple Router
switch ($request) {
    case 'login':
        if ($method === 'POST') {
            $stmt = $pdo->prepare("SELECT * FROM users WHERE username = ? AND password_hash = ?");
            $stmt->execute([$input['username'], $input['password']]);
            $user = $stmt->fetch();
            if ($user) {
                echo json_encode(['success' => true, 'user' => [
                    'id' => $user['id'],
                    'username' => $user['username'],
                    'role' => $user['role'],
                    'name' => $user['name']
                ]]);
            } else {
                http_response_code(401);
                echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
            }
        }
        break;

    case 'settings':
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT * FROM settings");
            $settings = $stmt->fetchAll();
            $formatted = [];
            foreach ($settings as $row) {
                $formatted[$row['key']] = $row['value'];
            }
            echo json_encode($formatted);
        } elseif ($method === 'POST') {
            foreach ($input as $key => $value) {
                $stmt = $pdo->prepare("INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?");
                $stmt->execute([$key, $value, $value]);
            }
            echo json_encode(['success' => true]);
        }
        break;

    case 'dashboard/stats':
        $collector_id = $_GET['collector_id'] ?? null;
        // Simplified stats for example
        $stats = [
            'customers' => $pdo->query("SELECT count(*) FROM customers")->fetchColumn(),
            'pendingBills' => $pdo->query("SELECT count(*) FROM bills WHERE status != 'Lunas'")->fetchColumn(),
            'revenue' => $pdo->query("SELECT sum(amount_paid) FROM bills")->fetchColumn() ?: 0,
            'collectors' => $pdo->query("SELECT count(*) FROM collectors")->fetchColumn(),
        ];
        echo json_encode($stats);
        break;

    case 'routes':
        if ($method === 'GET') {
            echo json_encode($pdo->query("SELECT * FROM routes")->fetchAll());
        }
        break;

    case 'customers':
        if ($method === 'GET') {
            $sql = "SELECT c.*, u.name, r.name as route_name, t.name as tariff_name 
                    FROM customers c 
                    JOIN users u ON c.user_id = u.id 
                    JOIN routes r ON c.route_id = r.id 
                    JOIN tariffs t ON c.tariff_id = t.id";
            echo json_encode($pdo->query($sql)->fetchAll());
        }
        break;

    default:
        http_response_code(404);
        echo json_encode(['error' => 'Route not found: ' . $request]);
        break;
}
?>
