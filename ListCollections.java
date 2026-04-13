import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import com.mongodb.client.MongoDatabase;

public class ListCollections {
    public static void main(String[] args) {
        try (MongoClient client = MongoClients.create("mongodb://localhost:27017")) {
            MongoDatabase db = client.getDatabase("inventory_db");
            for (String c : db.listCollectionNames()) {
                long count = db.getCollection(c).countDocuments();
                System.out.println(c + " -> " + count);
            }
        }
    }
}
