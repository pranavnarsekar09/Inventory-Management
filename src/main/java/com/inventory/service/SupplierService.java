package com.inventory.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.inventory.model.Supplier;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.SupplierRepository;

@Service
public class SupplierService {

    private final SupplierRepository repo;
    private final ProductRepository productRepo;

    public SupplierService(SupplierRepository repo, ProductRepository productRepo) {
        this.repo = repo;
        this.productRepo = productRepo;
    }

    public Supplier save(Supplier supplier) {
        sanitize(supplier);
        return repo.save(supplier);
    }

    public List<Supplier> getAll() {
        return repo.findAll();
    }

    public Supplier getById(String id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Supplier not found"));
    }

    public Supplier update(String id, Supplier updatedSupplier) {
        Supplier supplier = getById(id);

        supplier.setName(updatedSupplier.getName());
        supplier.setContactPerson(updatedSupplier.getContactPerson());
        supplier.setPhone(updatedSupplier.getPhone());
        supplier.setEmail(updatedSupplier.getEmail());
        supplier.setAddress(updatedSupplier.getAddress());

        sanitize(supplier);
        return repo.save(supplier);
    }

    public void delete(String id) {
        if (!repo.existsById(id)) {
            throw new RuntimeException("Supplier not found");
        }
        if (productRepo.countBySupplierId(id) > 0) {
            throw new RuntimeException("Supplier is assigned to one or more products");
        }
        repo.deleteById(id);
    }

    private void sanitize(Supplier supplier) {
        supplier.setName(trimToNull(supplier.getName()));
        supplier.setContactPerson(trimToNull(supplier.getContactPerson()));
        supplier.setPhone(trimToNull(supplier.getPhone()));
        supplier.setEmail(trimToNull(supplier.getEmail()));
        supplier.setAddress(trimToNull(supplier.getAddress()));

        if (supplier.getName() == null) {
            throw new RuntimeException("Supplier name is required");
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
