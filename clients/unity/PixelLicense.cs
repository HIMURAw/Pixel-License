// Pixel License: Unity client (dedicated servers / headless builds).
// Attach to a GameObject in your first scene.
using System.Collections;
using UnityEngine;
using UnityEngine.Networking;

public class PixelLicense : MonoBehaviour
{
    [SerializeField] string licenseUrl = "http://YOUR_SERVER_IP:3000/check";
    [SerializeField] string product = "my-game";

    IEnumerator Start()
    {
        for (int attempt = 1; attempt <= 5; attempt++)
        {
            using var req = UnityWebRequest.Get($"{licenseUrl}?product={UnityWebRequest.EscapeURL(product)}");
            yield return req.SendWebRequest();
            if (req.result == UnityWebRequest.Result.Success)
            {
                if (req.downloadHandler.text == "VALID")
                {
                    Debug.Log("[License] valid");
                    yield break;
                }
                Debug.LogError("[License] no license, quitting");
                Application.Quit();
                yield break;
            }
            yield return new WaitForSeconds(5 * attempt);
        }
        Debug.LogError("[License] license server unreachable, quitting");
        Application.Quit();
    }
}
