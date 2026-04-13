package com.inventory.controller;

import java.util.List;
import org.springframework.web.bind.annotation.*;
import com.inventory.model.Product;
import com.inventory.service.ProductService;

@RestController
@RequestMapping("/products")
@CrossOrigin
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    @PostMapping
    public Product save(@RequestBody Product p) {
        return service.save(p);
    }

    @GetMapping
    public List<Product> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Product getById(@PathVariable String id) {
        return service.getById(id);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        service.delete(id);
    }

    @PutMapping("/{id}")
    public Product update(@PathVariable String id, @RequestBody Product p) {
        return service.update(id, p);
    }
    @PostMapping("/{id}/stock-in")
    public Product stockIn(@PathVariable String id, @RequestParam int qty) {
        return service.stockIn(id, qty);
    }

    @PostMapping("/{id}/stock-out")
    public Product stockOut(@PathVariable String id, @RequestParam int qty) {
        return service.stockOut(id, qty);
    }

}