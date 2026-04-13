package com.inventory.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.model.StockMovement;

public interface StockMovementRepository extends MongoRepository<StockMovement, String> {
}