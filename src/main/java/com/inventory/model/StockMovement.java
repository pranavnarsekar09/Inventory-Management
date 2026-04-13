package com.inventory.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "stock_movements")
public class StockMovement {

    @Id
    private String id;

    private String productId;
    private String type;
    private int quantity;
    private LocalDateTime date;

    // ✅ No-arg constructor
    public StockMovement() {}

    // ✅ ALL-ARGS constructor (IMPORTANT)
    public StockMovement(String id, String productId, String type, int quantity, LocalDateTime date) {
        this.id = id;
        this.productId = productId;
        this.type = type;
        this.quantity = quantity;
        this.date = date;
    }

    // getters & setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public LocalDateTime getDate() { return date; }
    public void setDate(LocalDateTime date) { this.date = date; }
}