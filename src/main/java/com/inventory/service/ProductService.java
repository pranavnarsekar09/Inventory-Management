package com.inventory.service;

import java.util.List;
import org.springframework.stereotype.Service;

import com.inventory.model.Product;
import com.inventory.model.StockMovement;
import com.inventory.repository.ProductRepository;
import com.inventory.repository.StockMovementRepository;
import com.inventory.repository.SupplierRepository;

@Service
public class ProductService {

    private final ProductRepository repo;
    private final StockMovementRepository movementRepo;
    private final SupplierRepository supplierRepo;
    private final StockAlertService stockAlertService;

    public ProductService(ProductRepository repo, StockMovementRepository movementRepo, SupplierRepository supplierRepo,
            StockAlertService stockAlertService) {
        this.repo = repo;
        this.movementRepo = movementRepo;
        this.supplierRepo = supplierRepo;
        this.stockAlertService = stockAlertService;
    }

    // CREATE
    public Product save(Product p) {
        sanitizeAndValidate(p);
        Product saved = repo.save(p);
        return processAlertsAfterSave(saved);
    }

    // READ ALL
    public List<Product> getAll() {
        return repo.findAll();
    }

    // READ BY ID
    public Product getById(String id) {
        return repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    // DELETE
    public void delete(String id) {
        repo.deleteById(id);
    }

    // UPDATE
    public Product update(String id, Product updatedProduct) {
        Product p = getById(id);

        p.setName(updatedProduct.getName());
        p.setDescription(updatedProduct.getDescription());
        p.setPrice(updatedProduct.getPrice());
        p.setQuantity(updatedProduct.getQuantity());
        p.setMinStock(updatedProduct.getMinStock());
        p.setSupplierId(updatedProduct.getSupplierId());

        sanitizeAndValidate(p);
        Product saved = repo.save(p);
        return processAlertsAfterSave(saved);
    }

    // STOCK IN
    public Product stockIn(String productId, int qty) {
        Product p = getById(productId);

        p.setQuantity(p.getQuantity() + qty);
        Product updated = repo.save(p);

        movementRepo.save(new StockMovement(
                null, productId, "IN", qty, java.time.LocalDateTime.now()
        ));

        return processAlertsAfterSave(updated);
    }

    // STOCK OUT
    public Product stockOut(String productId, int qty) {
        Product p = getById(productId);

        if (p.getQuantity() < qty) {
            throw new RuntimeException("Not enough stock");
        }

        p.setQuantity(p.getQuantity() - qty);
        Product updated = repo.save(p);

        movementRepo.save(new StockMovement(
                null, productId, "OUT", qty, java.time.LocalDateTime.now()
        ));

        return processAlertsAfterSave(updated);
    }

    private void sanitizeAndValidate(Product product) {
        product.setName(trimToNull(product.getName()));
        product.setDescription(trimToNull(product.getDescription()));
        product.setSupplierId(trimToNull(product.getSupplierId()));

        if (product.getName() == null) {
            throw new RuntimeException("Product name is required");
        }

        if (product.getSupplierId() != null && !supplierRepo.existsById(product.getSupplierId())) {
            throw new RuntimeException("Supplier not found");
        }
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private Product processAlertsAfterSave(Product product) {
        boolean changed = false;

        if (product.getQuantity() <= 0) {
            if (!product.isOutOfStockAlertSent()) {
                stockAlertService.sendOutOfStockAlerts(product);
                product.setOutOfStockAlertSent(true);
                changed = true;
            }
            if (product.isLowStockAlertSent()) {
                product.setLowStockAlertSent(false);
                changed = true;
            }
        } else if (product.getQuantity() <= product.getMinStock()) {
            if (product.isOutOfStockAlertSent()) {
                product.setOutOfStockAlertSent(false);
                changed = true;
            }
            if (!product.isLowStockAlertSent()) {
                stockAlertService.sendLowStockAlerts(product);
                product.setLowStockAlertSent(true);
                changed = true;
            }
        } else {
            if (product.isLowStockAlertSent()) {
                product.setLowStockAlertSent(false);
                changed = true;
            }
            if (product.isOutOfStockAlertSent()) {
                product.setOutOfStockAlertSent(false);
                changed = true;
            }
        }

        return changed ? repo.save(product) : product;
    }
}
