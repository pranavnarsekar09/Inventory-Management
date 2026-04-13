import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.MongoDatabase;
import com.mongodb.client.result.DeleteResult;
import org.bson.Document;

public class ResetUsers {
    public static void main(String[] args) {
        String uri = "mongodb://localhost:27017";
        try (MongoClient client = MongoClients.create(uri)) {
            MongoDatabase db = client.getDatabase("inventory_db");
            MongoCollection<Document> users = db.getCollection("users");
            DeleteResult result = users.deleteMany(new Document());
            System.out.println("Deleted users: " + result.getDeletedCount());
        }
    }
}
