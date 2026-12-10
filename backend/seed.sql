CREATE DATABASE IF NOT EXISTS desafio_mental
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE desafio_mental;

-- Usuarios iniciales
INSERT INTO usuarios (nombre, email, passwordHash, rol)
VALUES
  ('Admin Desafío', 'admin@desafiomental.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8z6Z9f6n4p9x6Q8K1y5v2m3n4o5p6q', 'administrador'),
  ('Jugador Demo', 'jugador@desafiomental.com', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8z6Z9f6n4p9x6Q8K1y5v2m3n4o5p6q', 'usuario')
ON DUPLICATE KEY UPDATE
  nombre = VALUES(nombre),
  rol = VALUES(rol);

-- 20 preguntas iniciales (5 por categoría en 4 categorías)
INSERT INTO preguntas (id, categoria, enunciado)
VALUES
  -- Ciencia (1-5)
  (1, 'Ciencia', '¿Qué planeta del Sistema Solar tiene más lunas confirmadas?'),
  (2, 'Ciencia', '¿Cuál es el símbolo químico del oro?'),
  (3, 'Ciencia', '¿Qué gas absorben principalmente las plantas en la fotosíntesis?'),
  (4, 'Ciencia', '¿A qué temperatura hierve el agua pura a nivel del mar?'),
  (5, 'Ciencia', '¿Cuál es el órgano encargado de bombear la sangre en el cuerpo humano?'),

  -- Historia (6-10)
  (6, 'Historia', '¿En qué año llegó Cristóbal Colón a América?'),
  (7, 'Historia', '¿En qué año cayó el Muro de Berlín?'),
  (8, 'Historia', '¿Qué civilización construyó Machu Picchu?'),
  (9, 'Historia', '¿En qué siglo comenzó la Revolución Francesa?'),
  (10, 'Historia', '¿Quién fue el primer ser humano en viajar al espacio?'),

  -- Geografía (11-15)
  (11, 'Geografía', '¿Cuál es el río más largo del mundo?'),
  (12, 'Geografía', '¿Cuál es la capital de Canadá?'),
  (13, 'Geografía', '¿Cuál es el océano más grande de la Tierra?'),
  (14, 'Geografía', '¿En qué continente se encuentra Egipto?'),
  (15, 'Geografía', '¿Qué país tiene mayor superficie territorial del mundo?'),

  -- Cultura (16-20)
  (16, 'Cultura', '¿Quién escribió "Cien años de soledad"?'),
  (17, 'Cultura', '¿Cuántos jugadores tiene un equipo de fútbol en el campo?'),
  (18, 'Cultura', '¿Cuál es el idioma oficial de Brasil?'),
  (19, 'Cultura', '¿Cuántas teclas estándar tiene un piano acústico?'),
  (20, 'Cultura', '¿En qué país se originaron los Juegos Olímpicos de la Antigüedad?')
ON DUPLICATE KEY UPDATE
  categoria = VALUES(categoria),
  enunciado = VALUES(enunciado);

-- Limpia y carga las 4 opciones de cada pregunta (1 sola correcta por pregunta)
DELETE FROM opciones WHERE preguntaId BETWEEN 1 AND 20;

INSERT INTO opciones (preguntaId, texto, esCorrecta)
VALUES
  (1, 'Saturno', 1),
  (1, 'Marte', 0),
  (1, 'Venus', 0),
  (1, 'Mercurio', 0),
  (2, 'Au', 1),
  (2, 'Ag', 0),
  (2, 'Fe', 0),
  (2, 'Pb', 0),
  (3, 'Dióxido de carbono', 1),
  (3, 'Oxígeno', 0),
  (3, 'Nitrógeno', 0),
  (3, 'Helio', 0),
  (4, '100 °C', 1),
  (4, '90 °C', 0),
  (4, '120 °C', 0),
  (4, '80 °C', 0),
  (5, 'El corazón', 1),
  (5, 'Los pulmones', 0),
  (5, 'El hígado', 0),
  (5, 'Los riñones', 0),

  (6, '1492', 1),
  (6, '1519', 0),
  (6, '1453', 0),
  (6, '1776', 0),
  (7, '1989', 1),
  (7, '1969', 0),
  (7, '1991', 0),
  (7, '1975', 0),
  (8, 'Inca', 1),
  (8, 'Maya', 0),
  (8, 'Azteca', 0),
  (8, 'Olmeca', 0),
  (9, 'Siglo XVIII', 1),
  (9, 'Siglo XVII', 0),
  (9, 'Siglo XIX', 0),
  (9, 'Siglo XVI', 0),
  (10, 'Yuri Gagarin', 1),
  (10, 'Neil Armstrong', 0),
  (10, 'Buzz Aldrin', 0),
  (10, 'Alan Shepard', 0),

  (11, 'Río Amazonas', 1),
  (11, 'Río Danubio', 0),
  (11, 'Río Támesis', 0),
  (11, 'Río Bravo', 0),
  (12, 'Ottawa', 1),
  (12, 'Toronto', 0),
  (12, 'Vancouver', 0),
  (12, 'Montreal', 0),
  (13, 'Océano Pacífico', 1),
  (13, 'Océano Atlántico', 0),
  (13, 'Océano Índico', 0),
  (13, 'Océano Ártico', 0),
  (14, 'África', 1),
  (14, 'Asia', 0),
  (14, 'Europa', 0),
  (14, 'Medio Oriente', 0),
  (15, 'Rusia', 1),
  (15, 'Canadá', 0),
  (15, 'China', 0),
  (15, 'Estados Unidos', 0),

  (16, 'Gabriel García Márquez', 1),
  (16, 'Jorge Luis Borges', 0),
  (16, 'Mario Vargas Llosa', 0),
  (16, 'Julio Cortázar', 0),
  (17, '11', 1),
  (17, '10', 0),
  (17, '9', 0),
  (17, '12', 0),
  (18, 'Portugués', 1),
  (18, 'Español', 0),
  (18, 'Inglés', 0),
  (18, 'Francés', 0),
  (19, '88', 1),
  (19, '76', 0),
  (19, '61', 0),
  (19, '92', 0),
  (20, 'Grecia', 1),
  (20, 'Italia', 0),
  (20, 'Francia', 0),
  (20, 'Reino Unido', 0);