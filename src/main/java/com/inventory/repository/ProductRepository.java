package com.inventory.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.model.Product;

public interface ProductRepository extends MongoRepository<Product, String> {
    long countBySupplierId(String supplierId);
}
