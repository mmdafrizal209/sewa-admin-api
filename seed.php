<?php
include 'db.php';

$armada = [
    [
        "img" => "/images/avanza.png",
        "name" => "Toyota Avanza",
        "type" => "MPV",
        "kapasitas" => "7 Penumpang",
        "bbm" => "Bensin",
        "harga" => "250.000",
        "tersedia" => 1,
        "badge" => null
    ],
    [
        "img" => "/images/xenia.jpg",
        "name" => "Daihatsu Xenia",
        "type" => "MPV",
        "kapasitas" => "7 Penumpang",
        "bbm" => "Bensin",
        "harga" => "250.000",
        "tersedia" => 1,
        "badge" => null
    ],
    [
        "img" => "/images/rocky.jpg",
        "name" => "Daihatsu Rocky",
        "type" => "Compact SUV",
        "kapasitas" => "5 Penumpang",
        "bbm" => "Bensin",
        "harga" => "300.000",
        "tersedia" => 1,
        "badge" => "🔥 Favorit"
    ],
    [
        "img" => "/images/innova.jpg",
        "name" => "Toyota Innova",
        "type" => "MPV Premium",
        "kapasitas" => "7 Penumpang",
        "bbm" => "Diesel",
        "harga" => "450.000",
        "tersedia" => 1,
        "badge" => "⭐ Premium"
    ],
    [
        "img" => "/images/hrv.jpg",
        "name" => "Honda HR-V",
        "type" => "SUV",
        "kapasitas" => "5 Penumpang",
        "bbm" => "Bensin",
        "harga" => "400.000",
        "tersedia" => 0,
        "badge" => null
    ]
];

$inserted = 0;
foreach($armada as $car) {
    // Check if exists first to avoid duplicates (optional but good practice)
    $stmt = $conn->prepare("SELECT id FROM vehicles WHERE name = :name");
    $stmt->bindParam(':name', $car['name']);
    $stmt->execute();
    
    if($stmt->rowCount() == 0) {
        $insert = $conn->prepare("INSERT INTO vehicles (img, name, type, kapasitas, bbm, harga, tersedia, badge) VALUES (:img, :name, :type, :kapasitas, :bbm, :harga, :tersedia, :badge)");
        $insert->execute([
            ':img' => $car['img'],
            ':name' => $car['name'],
            ':type' => $car['type'],
            ':kapasitas' => $car['kapasitas'],
            ':bbm' => $car['bbm'],
            ':harga' => $car['harga'],
            ':tersedia' => $car['tersedia'],
            ':badge' => $car['badge']
        ]);
        $inserted++;
    }
}

echo json_encode(["message" => "Database seeded successfully. $inserted records added."]);
?>
