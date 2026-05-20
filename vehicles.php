<?php
include 'db.php';

$method = $_SERVER['REQUEST_METHOD'];
if ($method == 'OPTIONS') {
    http_response_code(200);
    exit();
}

switch($method) {
    case 'GET':
        if(isset($_GET['id'])) {
            $stmt = $conn->prepare("SELECT * FROM vehicles WHERE id = :id");
            $stmt->bindParam(':id', $_GET['id']);
            $stmt->execute();
            $result = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode($result);
        } else {
            $stmt = $conn->prepare("SELECT * FROM vehicles ORDER BY id DESC");
            $stmt->execute();
            $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($result);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        if(!empty($data->name) && !empty($data->img)) {
            $stmt = $conn->prepare("INSERT INTO vehicles (img, name, type, kapasitas, bbm, harga, tersedia, badge) VALUES (:img, :name, :type, :kapasitas, :bbm, :harga, :tersedia, :badge)");
            $stmt->bindParam(':img', $data->img);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':type', $data->type);
            $stmt->bindParam(':kapasitas', $data->kapasitas);
            $stmt->bindParam(':bbm', $data->bbm);
            $stmt->bindParam(':harga', $data->harga);
            
            $tersedia = isset($data->tersedia) ? $data->tersedia : 1;
            $stmt->bindParam(':tersedia', $tersedia);
            
            $badge = !empty($data->badge) ? $data->badge : null;
            $stmt->bindParam(':badge', $badge);

            if($stmt->execute()) {
                echo json_encode(["message" => "Vehicle added successfully.", "id" => $conn->lastInsertId()]);
            } else {
                echo json_encode(["message" => "Failed to add vehicle."]);
            }
        } else {
            echo json_encode(["message" => "Incomplete data."]);
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        if(!empty($data->id)) {
            $stmt = $conn->prepare("UPDATE vehicles SET img=:img, name=:name, type=:type, kapasitas=:kapasitas, bbm=:bbm, harga=:harga, tersedia=:tersedia, badge=:badge WHERE id=:id");
            $stmt->bindParam(':id', $data->id);
            $stmt->bindParam(':img', $data->img);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':type', $data->type);
            $stmt->bindParam(':kapasitas', $data->kapasitas);
            $stmt->bindParam(':bbm', $data->bbm);
            $stmt->bindParam(':harga', $data->harga);
            
            $tersedia = isset($data->tersedia) ? $data->tersedia : 1;
            $stmt->bindParam(':tersedia', $tersedia);
            
            $badge = !empty($data->badge) ? $data->badge : null;
            $stmt->bindParam(':badge', $badge);

            if($stmt->execute()) {
                echo json_encode(["message" => "Vehicle updated successfully."]);
            } else {
                echo json_encode(["message" => "Failed to update vehicle."]);
            }
        } else {
            echo json_encode(["message" => "ID is required."]);
        }
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents("php://input"));
        $id = isset($_GET['id']) ? $_GET['id'] : (isset($data->id) ? $data->id : null);
        
        if(!empty($id)) {
            $stmt = $conn->prepare("DELETE FROM vehicles WHERE id = :id");
            $stmt->bindParam(':id', $id);
            if($stmt->execute()) {
                echo json_encode(["message" => "Vehicle deleted successfully."]);
            } else {
                echo json_encode(["message" => "Failed to delete vehicle."]);
            }
        } else {
            echo json_encode(["message" => "ID is required."]);
        }
        break;
}
?>
