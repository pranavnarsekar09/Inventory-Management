package com.inventory.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "products")
public class Product {

    @Id
    private String id;

    private String name;
    private String description;
    private double price;
    private int quantity;
    private int minStock;
    private String supplierId;
    private boolean lowStockAlertSent;
    private boolean outOfStockAlertSent;

    // getters
    public String getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public double getPrice() { return price; }
    public int getQuantity() { return quantity; }
    public int getMinStock() { return minStock; }
    public String getSupplierId() { return supplierId; }
    public boolean isLowStockAlertSent() { return lowStockAlertSent; }
    public boolean isOutOfStockAlertSent() { return outOfStockAlertSent; }

    // setters
    public void setId(String id) { this.id = id; }
    public void setName(String name) { this.name = name; }
    public void setDescription(String description) { this.description = description; }
    public void setPrice(double price) { this.price = price; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public void setMinStock(int minStock) { this.minStock = minStock; }
    public void setSupplierId(String supplierId) { this.supplierId = supplierId; }
    public void setLowStockAlertSent(boolean lowStockAlertSent) { this.lowStockAlertSent = lowStockAlertSent; }
    public void setOutOfStockAlertSent(boolean outOfStockAlertSent) { this.outOfStockAlertSent = outOfStockAlertSent; }
}
