import com.mongodb.client.MongoClient;
import com.mongodb.client.MongoClients;
import com.mongodb.client.MongoDatabase;
import org.bson.Document;

public class CheckUsers {
    public static void main(String[] args) {
        try (MongoClient client = MongoClients.create("mongodb://localhost:27017")) {
            for (String dbName : client.listDatabaseNames()) {
                MongoDatabase db = client.getDatabase(dbName);
                boolean hasUsers = false;
                for (String c : db.listCollectionNames()) {
                    if ("users".equals(c)) {
                        hasUsers = true;
                        break;
                    }
                }
                if (hasUsers) {
                    long count = db.getCollection("users").countDocuments(new Document());
                    System.out.println(dbName + " -> users count: " + count);
                }
            }
        }
    }
}
