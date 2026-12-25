-- Run this script in the database selected in phpMyAdmin or MySQL Workbench.
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

-- Sample records, inserted only if the table is empty.
INSERT INTO students (name)
SELECT sample.name FROM (
    SELECT 'Ali' AS name
    UNION ALL SELECT 'Sara'
    UNION ALL SELECT 'Lina'
) AS sample
WHERE NOT EXISTS (SELECT 1 FROM students);
