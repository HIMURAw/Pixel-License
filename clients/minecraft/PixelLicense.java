// Pixel License: Minecraft (Spigot / Paper) client. Call from your plugin's onEnable():
//     PixelLicense.verify(this, "http://YOUR_SERVER_IP:3000/check", "my-plugin");
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import org.bukkit.Bukkit;
import org.bukkit.plugin.java.JavaPlugin;

public final class PixelLicense {
    private PixelLicense() {}

    public static void verify(JavaPlugin plugin, String url, String product) {
        // Off the main thread: a slow license server must not freeze the game.
        Bukkit.getScheduler().runTaskAsynchronously(plugin, () -> {
            String status = "ERROR";
            try {
                HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
                HttpRequest req = HttpRequest.newBuilder(URI.create(url + "?product="
                        + URLEncoder.encode(product, StandardCharsets.UTF_8))).GET().build();
                status = client.send(req, HttpResponse.BodyHandlers.ofString()).body().trim();
            } catch (Exception ignored) {
            }
            if (!status.equals("VALID")) {
                String why = status.equals("INVALID") ? "no license" : "license server unreachable";
                plugin.getLogger().severe("[License] " + why + ", disabling.");
                Bukkit.getScheduler().runTask(plugin, () -> Bukkit.getPluginManager().disablePlugin(plugin));
            }
        });
    }
}
