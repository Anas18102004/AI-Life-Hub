# Test which backend server is responding
$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJLcmlzMTIzIiwiZXhwIjoxNzYzMjgzMjgyLCJ0eXBlIjoiYWNjZXNzIn0.oWDs8y20SABMJ605dnbdZ3_qpoMZ_73nqA-RUzO8jeo"

Write-Host "Testing backend at http://localhost:8000/api/agent/ask" -ForegroundColor Cyan

$headers = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
}

$body = @{
    prompt = "test message from script"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:8000/api/agent/ask" -Method Post -Headers $headers -Body $body
    Write-Host "`nResponse:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 10
} catch {
    Write-Host "`nError:" -ForegroundColor Red
    Write-Host $_.Exception.Message
    Write-Host $_.Exception.Response
}
