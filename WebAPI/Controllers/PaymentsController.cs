using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using WebAPI.DTOs.Payments;
using WebAPI.Services.Interfaces;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly IPaymentService _paymentService;

    public PaymentsController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    [HttpGet]
    [Authorize(Roles = "Teller,Admin")]
    public async Task<ActionResult<IEnumerable<PaymentDto>>> GetAll()
    {
        var payments = await _paymentService.GetAllAsync();

        return Ok(payments);
    }

    [HttpGet("{id:int}")]
    [Authorize]
    public async Task<ActionResult<PaymentDto>> GetById(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var isStaff = User.IsInRole("Teller") ||
                      User.IsInRole("Admin");

        var payment = await _paymentService.GetByIdAsync(
            id,
            isStaff ? null : userId);

        if (payment is null)
        {
            return NotFound(new
            {
                message = "Payment not found."
            });
        }

        return Ok(payment);
    }

    [HttpGet("order/{orderId:int}")]
    [Authorize]
    public async Task<ActionResult<PaymentDto>> GetByOrderId(int orderId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        var isStaff = User.IsInRole("Teller") ||
                      User.IsInRole("Admin");

        var payment = await _paymentService.GetByOrderIdAsync(
            orderId,
            isStaff ? null : userId);

        if (payment is null)
        {
            return NotFound(new
            {
                message = "Payment not found for this order."
            });
        }

        return Ok(payment);
    }

    [HttpPost]
    [Authorize(Roles = "Customer,Teller,Admin")]
    public async Task<ActionResult<PaymentDto>> Create(CreatePaymentDto dto)
    {
        var userId = User.IsInRole("Customer")
            ? User.FindFirstValue(ClaimTypes.NameIdentifier)
            : null;

        var payment = await _paymentService.CreateAsync(dto, userId);

        if (payment is null)
        {
            return BadRequest(new
            {
                message = "Unable to create payment. " +
                          "Check the order, its ownership, its status, " +
                          "and whether it already has a payment."
            });
        }

        return CreatedAtAction(
            nameof(GetById),
            new { id = payment.PaymentId },
            payment);
    }

    [HttpPatch("{id:int}/status")]
    [Authorize(Roles = "Teller,Admin")]
    public async Task<IActionResult> UpdateStatus(
    int id,
    UpdatePaymentStatusDto dto)
    {
        var updated = await _paymentService.UpdateStatusAsync(id, dto);

        if (!updated)
        {
            return NotFound(new
            {
                message = "Payment not found or invalid status transition."
            });
        }

        return NoContent();
    }
}