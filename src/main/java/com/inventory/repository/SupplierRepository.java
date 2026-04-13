package com.inventory.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.inventory.model.Supplier;

public interface SupplierRepository extends MongoRepository<Supplier, String> {
}
