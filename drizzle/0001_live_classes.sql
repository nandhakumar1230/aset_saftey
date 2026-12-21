-- Migration: Create live_classes and live_class_joins tables for /live-class
CREATE TABLE IF NOT EXISTS `live_classes` (
  `id` char(36) NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT 'Live Session',
  `meeting_uri` varchar(500) NOT NULL,
  `space_name` varchar(255) NOT NULL,
  `status` enum('LIVE','ENDED') NOT NULL DEFAULT 'LIVE',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `ended_at` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_live_classes_status_created` (`status`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `live_class_joins` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `class_id` char(36) NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `user_email` varchar(255) DEFAULT NULL,
  `joined_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  KEY `idx_live_class_joins_class` (`class_id`, `joined_at`),
  CONSTRAINT `fk_live_class_joins_class` FOREIGN KEY (`class_id`) REFERENCES `live_classes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_live_class_joins_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
